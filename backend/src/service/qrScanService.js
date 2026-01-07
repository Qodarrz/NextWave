import db from "../models/index.js";

const {
  DaftarHadir,
  PendaftaranKegiatan,
  Kegiatan,
  User,
  EventCertificateTemplate,
} = db;

import certificateService from "./certificateService.js";

async function processQRScan(userId, qr_data, ip_address, user_agent) {
  try {
    if (!qr_data) {
      throw new Error("Data QR tidak valid");
    }

    const event_id = qr_data;

    const event = await Kegiatan.findByPk(event_id);
    if (!event) {
      throw new Error("Event tidak ditemukan");
    }

    const existingRegistration = await PendaftaranKegiatan.findOne({
      where: {
        user_id: userId,
        kegiatan_id: event_id,
      },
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

    if (!existingRegistration) {
      throw new Error("Anda belum terdaftar pada event ini");
    }

    if (existingRegistration.status_pendaftaran === "hadir") {
      throw new Error("Anda sudah melakukan absensi untuk event ini");
    }

    await PendaftaranKegiatan.update(
      {
        status_pendaftaran: "hadir",
        waktu_absen: new Date(),
        ip_address: ip_address,
        user_agent: user_agent,
      },
      {
        where: {
          user_id: userId,
          kegiatan_id: event_id,
        },
      }
    );

    const absen = await DaftarHadir.create({
      pendaftaran_id: existingRegistration.id,
      ip_address: ip_address,
      user_agent: user_agent,
    });

    let certificateUrl = null;
    let certificateData = null;

    try {
      if (existingRegistration.kegiatan?.certificate_template) {
        console.log("🎨 Generating certificate for user...");

        certificateUrl =
          await certificateService.generateCertificateAfterAttendance(
            existingRegistration.id
          );

        certificateData = {
          certificate_url: certificateUrl,
          verification_code: certificateService.generateVerificationCode(),
          generated_at: new Date(),
        };

        console.log("✅ Certificate generated and saved successfully");
      } else {
        console.log("ℹ️ No certificate template found for this event");
      }
    } catch (certError) {
      console.error("❌ Error generating certificate:", certError);
    }

    return {
      event_name: event.nama_kegiatan,
      event_date: event.waktu_mulai,
      scan_time: new Date().toISOString(),
      certificate: certificateData,
    };
  } catch (error) {
    console.error("Error in processQRScan:", error);
    throw error;
  }
}

async function generateCertificateManual(pendaftaran_id) {
  try {
    const certificateUrl =
      await certificateService.generateCertificateAfterAttendance(
        pendaftaran_id
      );

    if (!certificateUrl) {
      throw new Error(
        "Tidak dapat menghasilkan sertifikat. Pastikan event memiliki template sertifikat."
      );
    }

    return {
      certificate_url: certificateUrl,
      download_url: `/api/certificates/download/${pendaftaran_id}`,
    };
  } catch (error) {
    console.error("Error in generateCertificateManual:", error);
    throw error;
  }
}

export default {
  processQRScan,
  generateCertificateManual,
};
