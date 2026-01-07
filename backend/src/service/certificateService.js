import { createCanvas, loadImage, registerFont } from "canvas";
import { put } from "@vercel/blob";
import fetch from "node-fetch";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import db from "../models/index.js";

const {
  EventCertificateTemplate,
  UserProgressEvent,
  CertificateVerification,
  PendaftaranKegiatan,
  User,
  Kegiatan,
} = db;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Konstanta untuk opsi teks
const DEFAULT_TEXT_OPTIONS = [
  { value: "nama_lengkap", label: "Nama Lengkap" },
  { value: "judul_event", label: "Judul Event" },
  { value: "tanggal_event", label: "Tanggal Event" },
  { value: "penyelenggara", label: "Penyelenggara" },
  { value: "kode_qr", label: "Kode QR" },
];

// Fungsi untuk mendapatkan data sertifikat berdasarkan field
function getCertificateData(field, registrationData, eventData, userData) {
  console.log(`🔍 Getting certificate data for field: ${field}`);
  
  switch (field) {
    case "nama_lengkap":
      const nama = userData?.nama_lengkap || userData?.get?.("nama_lengkap") || "";
      console.log(`✅ nama_lengkap: ${nama}`);
      return nama;

    case "judul_event":
      const judul = eventData?.judul_kegiatan || eventData?.get?.("judul_kegiatan") || eventData?.nama_kegiatan || "";
      console.log(`✅ judul_event: ${judul}`);
      return judul;

    case "tanggal_event":
      const tanggal = eventData?.waktu_mulai
        ? new Date(eventData.waktu_mulai).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : "";
      console.log(`✅ tanggal_event: ${tanggal}`);
      return tanggal;

    case "penyelenggara":
      const penyelenggara = eventData?.penyelenggara || eventData?.get?.("penyelenggara") || "Organizer";
      console.log(`✅ penyelenggara: ${penyelenggara}`);
      return penyelenggara;

    case "kode_qr":
      const kode = registrationData?.id ? `CERT-${registrationData.id}` : "";
      console.log(`✅ kode_qr: ${kode}`);
      return kode;

    default:
      console.log(`❌ Unknown field: ${field}`);
      return "";
  }
}

function extractFieldFromContent(content) {
  if (!content) return null;

  const match = content.match(/\[([^\]]+)\]/);
  if (match) {
    const fieldName = match[1]
      .toLowerCase()
      .replace(/\s+/g, "_")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    console.log(`🔍 Extracted field from content: "${match[1]}" -> "${fieldName}"`);
    return fieldName;
  }

  return null;
}

function getFieldFromContentMapping(content) {
  const mapping = {
    "[Nama Lengkap]": "nama_lengkap",
    "[nama lengkap]": "nama_lengkap",
    "[Judul Event]": "judul_event",
    "[judul event]": "judul_event",
    "[Tanggal Event]": "tanggal_event",
    "[tanggal event]": "tanggal_event",
    "[Penyelenggara]": "penyelenggara",
    "[penyelenggara]": "penyelenggara",
    "[Kode QR]": "kode_qr",
    "[kode qr]": "kode_qr",
  };

  return mapping[content] || null;
}

async function generateCertificateFromTemplate(templateUrl, data) {
  try {
    console.log("🔍 Generating certificate with data:", {
      user: data.user?.nama_lengkap,
      event: data.event?.judul_kegiatan,
      registrationId: data.registration?.id
    });

    console.log("📥 Loading template from:", templateUrl);
    const response = await fetch(templateUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch template: ${response.statusText}`);
    }

    const buffer = await response.arrayBuffer();
    const templateImage = await loadImage(Buffer.from(buffer));
    console.log("✅ Template loaded. Size:", templateImage.width, "x", templateImage.height);

    const canvas = createCanvas(templateImage.width, templateImage.height);
    const ctx = canvas.getContext("2d");

    ctx.drawImage(templateImage, 0, 0);

    let mapping;
    try {
      mapping = typeof data.mapping_schema === "string" ? JSON.parse(data.mapping_schema) : data.mapping_schema;
    } catch (parseError) {
      console.error("❌ Error parsing mapping schema:", parseError);
      throw new Error("Invalid mapping schema JSON");
    }

    console.log("📋 Mapping schema:", JSON.stringify(mapping, null, 2));

    // Register fonts jika ada
    if (mapping.fonts) {
      mapping.fonts.forEach((font) => {
        const fontPath = path.join(__dirname, "../public/fonts", font.file);
        if (fs.existsSync(fontPath)) {
          registerFont(fontPath, { family: font.family });
          console.log(`✅ Registered font: ${font.family}`);
        } else {
          console.log(`⚠️ Font file not found: ${fontPath}`);
        }
      });
    }

    // Handle format mapping baru (dengan elements array)
    if (mapping.elements && Array.isArray(mapping.elements)) {
      console.log("🔄 Processing new mapping format (elements array)");
      console.log(`📝 Number of elements: ${mapping.elements.length}`);
      
      const templateWidth = templateImage.width;
      const templateHeight = templateImage.height;
      
      const designWidth = mapping.canvasWidth || templateWidth;
      const designHeight = mapping.canvasHeight || templateHeight;
      
      console.log(`📐 Template size: ${templateWidth}x${templateHeight}`);
      console.log(`📐 Design size: ${designWidth}x${designHeight}`);
      
      const scaleX = templateWidth / designWidth;
      const scaleY = templateHeight / designHeight;
      
      console.log(`📐 Scale factors: X=${scaleX}, Y=${scaleY}`);

      mapping.elements.forEach((element, index) => {
        console.log(`\n--- Processing Element ${index} ---`);
        
        if (element.type === "text") {
          try {
            let usedField = element.field;
            
            if (!usedField && element.content) {
              usedField = getFieldFromContentMapping(element.content);
              if (usedField) {
                console.log(`🔍 Mapped content to field: "${element.content}" -> "${usedField}"`);
              } else {
                usedField = extractFieldFromContent(element.content);
              }
            }
            
            console.log(`🔍 Element ${index} final field:`, usedField);
            
            let textValue = "";
            
            if (usedField) {
              console.log(`🎯 Getting data for field: ${usedField}`);
              textValue = getCertificateData(usedField, data.registration, data.event, data.user);
            } else {
              console.log(`❌ No field defined for element ${index}`);
            }
            
            if (!textValue && element.content) {
              if (!element.content.includes('[') || !element.content.includes(']')) {
                textValue = element.content;
                console.log(`📝 Using content as static text: ${textValue}`);
              } else {
                console.log(`⚠️ Content is placeholder, not using as text: ${element.content}`);
              }
            }
            
            if (!textValue && element.default) {
              textValue = element.default;
              console.log(`📝 Using default value: ${textValue}`);
            }
            
            if (!textValue) {
              console.log(`⚠️ No text value for element ${index}`);
              textValue = `[MISSING: ${usedField || 'no field'}]`;
            }

            console.log(`🎯 Final text to render: "${textValue}"`);

            let x, y, fontSize;
            
            if (element.x <= 1 && element.y <= 1) {
              x = element.x * templateWidth;
              y = element.y * templateHeight;
              fontSize = element.fontSize * templateWidth;
              console.log(`📐 Relative coordinates: (${element.x}, ${element.y}) -> (${x}, ${y})`);
            } else {
              x = element.x * scaleX;
              y = element.y * scaleY;
              fontSize = element.fontSize * scaleX;
              console.log(`📐 Absolute coordinates scaled: (${element.x}, ${element.y}) -> (${x}, ${y})`);
            }

            console.log(`📐 Final position: (${x}, ${y})`);
            console.log(`📐 Font size: ${element.fontSize} -> ${fontSize}`);

            const fontFamily = element.fontFamily || "Arial";
            const finalFontSize = Math.round(fontSize);
            const fontColor = element.color || "#000000";
            const textAlign = element.align || "left";
            
            let fontStyle = "";
            if (element.isItalic) fontStyle += "italic ";
            if (element.isBold) fontStyle += "bold ";
            
            const finalFont = `${fontStyle}${finalFontSize}px ${fontFamily}`;
            ctx.font = finalFont;
            ctx.fillStyle = fontColor;
            ctx.textAlign = textAlign;
            ctx.textBaseline = "middle";

            let xPos = x;
            if (textAlign === "center") {
              xPos = canvas.width / 2;
            } else if (textAlign === "right") {
              xPos = canvas.width - x;
            }

            ctx.fillText(textValue, xPos, y);

            console.log(`✅ Rendered: "${textValue}" at (${Math.round(xPos)}, ${Math.round(y)}) with font: ${finalFont}`);

            ctx.fillStyle = 'red';
            ctx.fillRect(xPos - 2, y - 2, 4, 4);

          } catch (elementError) {
            console.error(`❌ Error rendering element ${index}:`, elementError);
          }
        } else {
          console.log(`⏭️ Skipping non-text element: ${element.type}`);
        }
      });
    } else if (mapping.fields && typeof mapping.fields === "object") {
      console.log("🔄 Processing old mapping format (fields object)");
      
      Object.keys(mapping.fields).forEach((fieldName) => {
        const config = mapping.fields[fieldName];
        
        let textValue = "";
        
        if (config.field && data[config.field]) {
          textValue = data[config.field];
        } else if (config.field) {
          textValue = getCertificateData(config.field, data.registration, data.event, data.user);
        } else if (config.default) {
          textValue = config.default;
        }

        const fontFamily = config.fontFamily || "Arial";
        const fontSize = config.fontSize || 24;
        const fontColor = config.color || "#000000";
        const textAlign = config.align || "left";

        ctx.font = `${fontSize}px ${fontFamily}`;
        ctx.fillStyle = fontColor;
        ctx.textAlign = textAlign;
        ctx.textBaseline = "middle";

        let xPos = config.x;
        if (textAlign === "center") {
          xPos = canvas.width / 2;
        } else if (textAlign === "right") {
          xPos = canvas.width - config.x;
        }

        ctx.fillText(textValue, xPos, config.y);

        console.log(`✅ Rendered: ${textValue} at (${xPos}, ${config.y})`);
      });
    } else {
      console.log("❌ Invalid mapping schema format - no elements or fields found");
      throw new Error("Invalid mapping schema format");
    }

    const certificateBuffer = canvas.toBuffer("image/png");
    console.log("✅ Certificate generated successfully");
    return certificateBuffer;
  } catch (error) {
    console.error("❌ Error generating certificate:", error);
    throw error;
  }
}

// Fungsi untuk debug mapping schema dari database
async function debugCertificateTemplate(event_id) {
  try {
    const certificateTemplate = await EventCertificateTemplate.findOne({
      where: { event_id: event_id },
    });

    if (!certificateTemplate) {
      console.log("❌ No certificate template found for event:", event_id);
      return null;
    }

    console.log("=== CERTIFICATE TEMPLATE DEBUG ===");
    console.log("Template URL:", certificateTemplate.template_url);
    console.log("Mapping Schema Type:", typeof certificateTemplate.mapping_schema);

    let mapping;
    if (typeof certificateTemplate.mapping_schema === "string") {
      mapping = JSON.parse(certificateTemplate.mapping_schema);
    } else {
      mapping = certificateTemplate.mapping_schema;
    }

    console.log("Mapping Schema Structure:", JSON.stringify(mapping, null, 2));

    if (mapping.elements && Array.isArray(mapping.elements)) {
      console.log("Elements found:", mapping.elements.length);
      mapping.elements.forEach((element, index) => {
        console.log(`Element ${index}:`, {
          type: element.type,
          field: element.field,
          x: element.x,
          y: element.y,
          fontSize: element.fontSize,
          hasField: !!element.field,
          fieldType: typeof element.field,
        });
      });
    }

    console.log("=== END DEBUG ===");

    return mapping;
  } catch (error) {
    console.error("Error debugging template:", error);
    return null;
  }
}

// Fungsi untuk generate kode verifikasi unik
function generateVerificationCode() {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

// Fungsi helper untuk generate sertifikat setelah absen
async function generateCertificateAfterAttendance(pendaftaran_id) {
  try {
    const registration = await PendaftaranKegiatan.findByPk(pendaftaran_id, {
      include: [
        { model: User, as: "user" },
        {
          model: Kegiatan,
          as: "kegiatan",
          include: [
            {
              model: EventCertificateTemplate,
              as: "certificate_template",
            },
          ],
        },
      ],
    });

    if (!registration || !registration.kegiatan?.certificate_template) {
      console.log("ℹ️ No certificate template found");
      return null;
    }

    const template = registration.kegiatan.certificate_template;

    const certificateDataPayload = {
      mapping_schema: template.mapping_schema,
      registration: registration,
      event: registration.kegiatan,
      user: registration.user,
      nama_lengkap: registration.user.nama_lengkap,
      judul_event: registration.kegiatan.nama_kegiatan,
      tanggal_event: registration.kegiatan.waktu_mulai,
      penyelenggara: registration.kegiatan.penyelenggara || "Organizer",
      kode_qr: `CERT-${registration.id}`,
    };

    const certificateBuffer = await generateCertificateFromTemplate(
      template.template_url,
      certificateDataPayload
    );

    const blob = await put(
      `certificates/${Date.now()}-${registration.user.nama_lengkap}-${registration.kegiatan.id}.png`,
      certificateBuffer,
      {
        access: "public",
        contentType: "image/png",
      }
    );

    const certificateUrl = blob.url;
    console.log("✅ Certificate uploaded to:", certificateUrl);

    const verificationCode = generateVerificationCode();

    let userProgress = await UserProgressEvent.findOne({
      where: { pendaftaran_id: registration.id },
    });

    if (userProgress) {
      await userProgress.update({
        certificate_url: certificateUrl,
        certificate_generated_at: new Date(),
        status: "completed",
      });
    } else {
      userProgress = await UserProgressEvent.create({
        pendaftaran_id: registration.id,
        certificate_url: certificateUrl,
        certificate_generated_at: new Date(),
        status: "completed",
      });
    }

    await CertificateVerification.create({
      certificate_id: userProgress.id,
      verification_code: verificationCode,
      verified: false,
      verified_at: null,
    });

    return certificateUrl;
  } catch (error) {
    console.error("❌ Error in generateCertificateAfterAttendance:", error);
    throw error;
  }
}

export default {
  generateCertificateFromTemplate,
  debugCertificateTemplate,
  generateVerificationCode,
  generateCertificateAfterAttendance,
  getCertificateData,
  extractFieldFromContent,
  getFieldFromContentMapping,
  DEFAULT_TEXT_OPTIONS
};