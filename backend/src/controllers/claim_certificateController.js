// controllers/pendaftaranController.js
import db from "../models/index.js";
import { validationResult } from "express-validator";

const claimCertificate = {
  // Get semua sertifikat by user_id
  getCertificatesByUserId: async (req, res) => {
    try {
      const user_id = req.user.id;

      const certificates = await db.UserProgressEvent.findAll({
        where: {
          "$pendaftaran.user_id$": user_id,
          is_visible: true,
        },
        include: [
          {
            model: db.PendaftaranKegiatan,
            as: "pendaftaran",
            attributes: ["id", "status_pendaftaran", "created_at"],
            include: [
              {
                model: db.User,
                as: "user",
                attributes: ["id", "nama_lengkap", "email"],
              },
              {
                model: db.Kegiatan,
                as: "kegiatan",
                attributes: [
                  "id",
                  "judul_kegiatan",
                  "waktu_mulai",
                  "waktu_berakhir",
                  "has_certificate",
                ],
                include: [
                  {
                    model: db.KategoriKegiatan,
                    as: "kategori",
                    attributes: ["id", "nama_kategori"],
                  },
                ],
              },
            ],
          },
        ],
        attributes: [
          "id",
          "certificate_url",
          "certificate_id",
          "certificate_data",
          "is_completed",
          "tanggal_diclaim", // Ini yang dipake sebagai track download
          "is_visible",
          "created_at",
          "updated_at",
        ],
        order: [["tanggal_diclaim", "DESC"]],
      });

      if (!certificates || certificates.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Tidak ada sertifikat ditemukan untuk user ini",
        });
      }

      // Format response
      const formattedCertificates = certificates.map((cert) => ({
        id: cert.id,
        certificate_id: cert.certificate_id,
        certificate_url: cert.certificate_url,
        certificate_data: cert.certificate_data,
        is_completed: cert.is_completed,
        tanggal_diclaim: cert.tanggal_diclaim, // Status claimed/downloaded
        is_claimed: !!cert.tanggal_diclaim, // Flag boolean buat frontend
        is_visible: cert.is_visible,
        user: {
          id: cert.pendaftaran.user.id,
          nama_lengkap: cert.pendaftaran.user.nama_lengkap,
          email: cert.pendaftaran.user.email,
        },
        kegiatan: {
          id: cert.pendaftaran.kegiatan.id,
          judul_kegiatan: cert.pendaftaran.kegiatan.judul_kegiatan,
          waktu_mulai: cert.pendaftaran.kegiatan.waktu_mulai,
          waktu_berakhir: cert.pendaftaran.kegiatan.waktu_berakhir,
          kategori: cert.pendaftaran.kegiatan.kategori,
        },
        status_pendaftaran: cert.pendaftaran.status_pendaftaran,
      }));

      return res.status(200).json({
        success: true,
        data: formattedCertificates,
        total: formattedCertificates.length,
      });
    } catch (error) {
      console.error("Error getting certificates:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  // CLAIM/DOWNLOAD CERTIFICATE - Ini yang utama bro!
  claimCertificate: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: errors.array(),
        });
      }

      const { pendaftaran_id } = req.body;
      const user_id = req.user.id;

      // Cek apakah pendaftaran exists dan milik user yang sesuai
      const pendaftaran = await db.PendaftaranKegiatan.findOne({
        where: {
          id: pendaftaran_id,
          user_id: user_id,
        },
        include: [
          {
            model: db.Kegiatan,
            as: "kegiatan",
            attributes: ["id", "judul_kegiatan", "has_certificate", "status"],
          },
          {
            model: db.DaftarHadir,
            as: "kehadiran",
            attributes: ["id", "waktu_absen"],
          },
          {
            model: db.UserProgressEvent,
            as: "progress",
            attributes: ["id", "certificate_id", "tanggal_diclaim"],
          },
        ],
      });

      if (!pendaftaran) {
        return res.status(404).json({
          success: false,
          message: "Pendaftaran tidak ditemukan atau tidak memiliki akses",
        });
      }

      // Cek apakah kegiatan sudah selesai dan punya sertifikat
      if (pendaftaran.kegiatan.status !== "selesai") {
        return res.status(400).json({
          success: false,
          message: "Kegiatan belum selesai, sertifikat belum bisa di-claim",
        });
      }

      if (!pendaftaran.kegiatan.has_certificate) {
        return res.status(400).json({
          success: false,
          message: "Kegiatan ini tidak menyediakan sertifikat",
        });
      }

      // Cek apakah user sudah hadir (jika required)
      if (!pendaftaran.kehadiran) {
        return res.status(400).json({
          success: false,
          message: "Anda harus hadir di kegiatan untuk bisa claim sertifikat",
        });
      }

      let certificate;
      const now = new Date();

      // Jika sertifikat sudah ada, update tanggal_diclaim (re-download)
      if (pendaftaran.progress) {
        certificate = await db.UserProgressEvent.update(
          {
            tanggal_diclaim: now, // Update timestamp setiap download
            is_completed: true,
          },
          {
            where: { id: pendaftaran.progress.id },
            returning: true,
          }
        );

        certificate = certificate[1][0]; // Get updated record
      } else {
        // Jika belum ada, buat baru
        const certificateId = `CERT-${Date.now()}-${Math.random()
          .toString(36)
          .substr(2, 9)}`;

        const certificateData = {
          participant_name: req.user.nama_lengkap,
          event_title: pendaftaran.kegiatan.judul_kegiatan,
          event_date: pendaftaran.kegiatan.waktu_mulai,
          certificate_id: certificateId,
          issued_date: now.toISOString(),
        };

        certificate = await db.UserProgressEvent.create({
          pendaftaran_id,
          is_completed: true,
          certificate_url: `/certificates/${certificateId}`,
          certificate_data: certificateData,
          certificate_id: certificateId,
          tanggal_diclaim: now, // Set timestamp claim/download
          is_visible: true,
        });
      }

      // Log activity
      await db.ActivityLog.create({
        user_id: user_id,
        nama_lengkap: req.user.nama_lengkap,
        activity_type: pendaftaran.progress
          ? "certificate_redownloaded"
          : "certificate_claimed",
        description: `${
          pendaftaran.progress ? "Re-download" : "Claim"
        } sertifikat untuk kegiatan: ${pendaftaran.kegiatan.judul_kegiatan}`,
        ip_address: req.ip,
        user_agent: req.get("User-Agent"),
      });

      return res.status(pendaftaran.progress ? 200 : 201).json({
        success: true,
        message: pendaftaran.progress
          ? "Sertifikat berhasil di-download ulang"
          : "Sertifikat berhasil di-claim",
        data: {
          ...certificate.toJSON(),
          is_claimed: true,
          download_count: pendaftaran.progress ? "multiple" : "first", // Bisa ditambah counter jika perlu
        },
      });
    } catch (error) {
      console.error("Error claiming certificate:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  // Get certificate detail + mark as accessed (optional)
  getCertificateDetail: async (req, res) => {
    try {
      const { certificate_id } = req.params;
      const user_id = req.user?.id; // Optional, bisa tanpa auth

      const certificate = await db.UserProgressEvent.findOne({
        where: { certificate_id },
        include: [
          {
            model: db.PendaftaranKegiatan,
            as: "pendaftaran",
            attributes: ["id", "status_pendaftaran", "created_at", "user_id"],
            include: [
              {
                model: db.User,
                as: "user",
                attributes: ["id", "nama_lengkap", "email"],
              },
              {
                model: db.Kegiatan,
                as: "kegiatan",
                attributes: [
                  "id",
                  "judul_kegiatan",
                  "waktu_mulai",
                  "waktu_berakhir",
                  "deskripsi_kegiatan",
                ],
                include: [
                  {
                    model: db.KategoriKegiatan,
                    as: "kategori",
                    attributes: ["id", "nama_kategori"],
                  },
                ],
              },
            ],
          },
          {
            model: db.CertificateVerification,
            as: "verifications",
            attributes: ["id", "verification_time", "verifier_ip"],
            order: [["verification_time", "DESC"]],
          },
        ],
      });

      if (!certificate) {
        return res.status(404).json({
          success: false,
          message: "Sertifikat tidak ditemukan",
        });
      }

      // Jika user authenticated dan pemilik sertifikat, update tanggal_diclaim (optional)
      if (user_id && certificate.pendaftaran.user_id === user_id) {
        // Optional: update setiap kali dilihat detailnya
        // await certificate.update({ tanggal_diclaim: new Date() });
      }

      // Format response
      const formattedCertificate = {
        id: certificate.id,
        certificate_id: certificate.certificate_id,
        certificate_url: certificate.certificate_url,
        certificate_data: certificate.certificate_data,
        is_completed: certificate.is_completed,
        tanggal_diclaim: certificate.tanggal_diclaim, // Timestamp claim/download
        is_claimed: !!certificate.tanggal_diclaim, // Flag buat frontend
        is_visible: certificate.is_visible,
        user: {
          id: certificate.pendaftaran.user.id,
          nama_lengkap: certificate.pendaftaran.user.nama_lengkap,
          email: certificate.pendaftaran.user.email,
        },
        kegiatan: {
          id: certificate.pendaftaran.kegiatan.id,
          judul_kegiatan: certificate.pendaftaran.kegiatan.judul_kegiatan,
          deskripsi_kegiatan:
            certificate.pendaftaran.kegiatan.deskripsi_kegiatan,
          waktu_mulai: certificate.pendaftaran.kegiatan.waktu_mulai,
          waktu_berakhir: certificate.pendaftaran.kegiatan.waktu_berakhir,
          kategori: certificate.pendaftaran.kegiatan.kategori,
        },
        status_pendaftaran: certificate.pendaftaran.status_pendaftaran,
        verification_history: certificate.verifications,
        total_verifications: certificate.verifications.length,
      };

      return res.status(200).json({
        success: true,
        data: formattedCertificate,
      });
    } catch (error) {
      console.error("Error getting certificate detail:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  // Get claim statistics
  getClaimStats: async (req, res) => {
    try {
      const { user_id } = req.params;

      const stats = await db.UserProgressEvent.findAll({
        where: {
          "$pendaftaran.user_id$": user_id,
        },
        attributes: [
          [
            db.Sequelize.fn("COUNT", db.Sequelize.col("id")),
            "total_certificates",
          ],
          [
            db.Sequelize.fn(
              "SUM",
              db.Sequelize.literal(
                "CASE WHEN tanggal_diclaim IS NOT NULL THEN 1 ELSE 0 END"
              )
            ),
            "claimed_certificates",
          ],
          [
            db.Sequelize.fn(
              "SUM",
              db.Sequelize.literal(
                "CASE WHEN tanggal_diclaim IS NULL THEN 1 ELSE 0 END"
              )
            ),
            "unclaimed_certificates",
          ],
        ],
        include: [
          {
            model: db.PendaftaranKegiatan,
            as: "pendaftaran",
            attributes: [],
          },
        ],
        raw: true,
      });

      return res.status(200).json({
        success: true,
        data: stats[0] || {
          total_certificates: 0,
          claimed_certificates: 0,
          unclaimed_certificates: 0,
        },
      });
    } catch (error) {
      console.error("Error getting claim stats:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  downloadCertificate: async (req, res) => {
    try {
      const { id } = req.params; // ID dari UserProgressEvent
      const user_id = req.user.id;

      // Cek apakah sertifikat exists dan milik user yang sesuai
      const certificate = await db.UserProgressEvent.findOne({
        where: { id },
        include: [
          {
            model: db.PendaftaranKegiatan,
            as: "pendaftaran",
            where: { user_id },
            attributes: ["id", "user_id"],
            include: [
              {
                model: db.Kegiatan,
                as: "kegiatan",
                attributes: ["id", "judul_kegiatan"],
              },
            ],
          },
        ],
      });

      if (!certificate) {
        return res.status(404).json({
          success: false,
          message: "Sertifikat tidak ditemukan atau tidak memiliki akses",
        });
      }

      const now = new Date();

      // Update status download
      const updateData = {
        is_completed: true,
        tanggal_diclaim: now,
      };

      // Generate certificate_id jika masih null
      if (!certificate.certificate_id) {
        updateData.certificate_id = `CERT-${Date.now()}-${Math.random()
          .toString(36)
          .substr(2, 9)}`;
      }

      // Update certificate data jika masih null
      if (!certificate.certificate_data) {
        updateData.certificate_data = {
          participant_name: req.user.nama_lengkap,
          event_title: certificate.pendaftaran.kegiatan.judul_kegiatan,
          event_date: certificate.pendaftaran.kegiatan.waktu_mulai,
          certificate_id:
            updateData.certificate_id || certificate.certificate_id,
          issued_date: now.toISOString(),
          downloaded_at: now.toISOString(),
        };
      }

      // Update database
      await db.UserProgressEvent.update(updateData, {
        where: { id },
      });

      // Get updated certificate
      const updatedCertificate = await db.UserProgressEvent.findByPk(id);

      // Log activity
      await db.ActivityLog.create({
        user_id: user_id,
        nama_lengkap: req.user.nama_lengkap,
        activity_type: "certificate_downloaded",
        description: `Download sertifikat: ${updatedCertificate.certificate_id} untuk kegiatan ${certificate.pendaftaran.kegiatan.judul_kegiatan}`,
        ip_address: req.ip,
        user_agent: req.get("User-Agent"),
      });

      // Return response dengan file download (atau URL)
      return res.status(200).json({
        success: true,
        message: "Sertifikat berhasil didownload",
        data: {
          id: updatedCertificate.id,
          certificate_id: updatedCertificate.certificate_id,
          certificate_url: updatedCertificate.certificate_url,
          certificate_data: updatedCertificate.certificate_data,
          is_completed: updatedCertificate.is_completed,
          tanggal_diclaim: updatedCertificate.tanggal_diclaim,
          is_claimed: true,
          download_url: updatedCertificate.certificate_url, // URL untuk download file
          file_name: `sertifikat-${updatedCertificate.certificate_id}.png`, // atau .pdf
        },
      });
    } catch (error) {
      console.error("Error downloading certificate:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  

  // DOWNLOAD CERTIFICATE BY CERTIFICATE_ID - Alternatif pake certificate_id
  downloadCertificateById: async (req, res) => {
    try {
      const { certificate_id } = req.params;
      const user_id = req.user.id;

      // Cek apakah sertifikat exists dan milik user yang sesuai
      const certificate = await db.UserProgressEvent.findOne({
        where: { certificate_id },
        include: [
          {
            model: db.PendaftaranKegiatan,
            as: "pendaftaran",
            where: { user_id },
            attributes: ["id", "user_id"],
            include: [
              {
                model: db.Kegiatan,
                as: "kegiatan",
                attributes: ["id", "judul_kegiatan"],
              },
            ],
          },
        ],
      });

      if (!certificate) {
        return res.status(404).json({
          success: false,
          message: "Sertifikat tidak ditemukan atau tidak memiliki akses",
        });
      }

      const now = new Date();

      // Update status download
      const updateData = {
        is_completed: true,
        tanggal_diclaim: now,
      };

      // Update certificate data jika masih null
      if (!certificate.certificate_data) {
        updateData.certificate_data = {
          participant_name: req.user.nama_lengkap,
          event_title: certificate.pendaftaran.kegiatan.judul_kegiatan,
          event_date: certificate.pendaftaran.kegiatan.waktu_mulai,
          certificate_id: certificate.certificate_id,
          issued_date: now.toISOString(),
          downloaded_at: now.toISOString(),
        };
      }

      // Update database
      await db.UserProgressEvent.update(updateData, {
        where: { certificate_id },
      });

      // Get updated certificate
      const updatedCertificate = await db.UserProgressEvent.findOne({
        where: { certificate_id },
      });

      // Log activity
      await db.ActivityLog.create({
        user_id: user_id,
        nama_lengkap: req.user.nama_lengkap,
        activity_type: "certificate_downloaded",
        description: `Download sertifikat: ${certificate_id} untuk kegiatan ${certificate.pendaftaran.kegiatan.judul_kegiatan}`,
        ip_address: req.ip,
        user_agent: req.get("User-Agent"),
      });

      // Jika mau langsung serve file, bisa pake ini:
      // return res.redirect(certificate.certificate_url);

      // Atau return data untuk frontend download
      return res.status(200).json({
        success: true,
        message: "Sertifikat berhasil didownload",
        data: {
          id: updatedCertificate.id,
          certificate_id: updatedCertificate.certificate_id,
          certificate_url: updatedCertificate.certificate_url,
          certificate_data: updatedCertificate.certificate_data,
          is_completed: updatedCertificate.is_completed,
          tanggal_diclaim: updatedCertificate.tanggal_diclaim,
          is_claimed: true,
          download_url: updatedCertificate.certificate_url,
          file_name: `sertifikat-${updatedCertificate.certificate_id}.png`,
        },
      });
    } catch (error) {
      console.error("Error downloading certificate:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  },
};

export default claimCertificate;
