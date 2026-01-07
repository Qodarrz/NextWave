// controllers/pendaftaranController.js
import db from "../models/index.js";
import { validationResult } from "express-validator";
import { sendRegistrationEmail } from "../helper/pendaftaranhelper.js";

const pendaftaranController = {
  async daftarKegiatan(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { kegiatan_id } = req.body;
    const user_id = req.user.id;

    // Cek kelengkapan data user
    const user = await db.User.findByPk(user_id);
    if (!user) {
      return res.status(404).json({
        message: "User tidak ditemukan",
      });
    }

    // Validasi kelengkapan data user
    const requiredFields = [
      'nama_lengkap',
      'email', 
      'no_handphone',
      'alamat',
      'pendidikan_terakhir'
    ];

    const missingFields = requiredFields.filter(field => {
      const value = user[field];
      return value === null || value === undefined || value === '';
    });

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: "Data profil belum lengkap",
        details: `Lengkapi data berikut: ${missingFields.join(', ')}`,
        missingFields: missingFields
      });
    }

    // Validasi existing registration
    const existingRegistration = await db.PendaftaranKegiatan.findOne({
      where: { user_id, kegiatan_id },
    });

    if (existingRegistration) {
      return res.status(400).json({
        message: "Anda sudah terdaftar pada kegiatan ini",
      });
    }

    const kegiatan = await db.Kegiatan.findByPk(kegiatan_id);
    const now = new Date();

    if (
      kegiatan.batas_pendaftaran &&
      now > new Date(kegiatan.batas_pendaftaran)
    ) {
      return res.status(400).json({
        message: "Pendaftaran untuk kegiatan ini sudah ditutup",
      });
    }

    if (now > new Date(kegiatan.waktu_mulai)) {
      return res.status(400).json({
        message: "Kegiatan sudah dimulai, pendaftaran ditutup",
      });
    }

    const pendaftaran = await db.PendaftaranKegiatan.create({
      user_id,
      kegiatan_id,
      status_pendaftaran: "terdaftar",
    });

    const kegiatanData = await db.Kegiatan.findByPk(kegiatan_id, {
      include: [{ model: db.KategoriKegiatan, as: "kategori" }],
    });

    await sendRegistrationEmail(
      user.email,
      user.nama_lengkap,
      kegiatanData.judul_kegiatan,
      kegiatanData.waktu_mulai,
      kegiatanData.lokasi_kegiatan
    );

    return res.status(201).json({
      message: "Pendaftaran berhasil",
      data: pendaftaran,
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
},

  async getPendaftaranByUser(req, res) {
    try {
      const user_id = req.user.id;
      const { status, page = 1, limit = 10 } = req.query;

      const whereCondition = { user_id };
      if (status) {
        whereCondition.status_pendaftaran = status;
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await db.PendaftaranKegiatan.findAndCountAll({
        where: whereCondition,
        include: [
          {
            model: db.Kegiatan,
            as: "kegiatan",
            include: [{ model: db.KategoriKegiatan, as: "kategori" }],
          },
          { model: db.DaftarHadir, as: "kehadiran" },
          { model: db.UserProgressEvent, as: "progress" },
        ],
        order: [["created_at", "DESC"]],
        limit: parseInt(limit),
        offset: offset,
      });

      return res.json({
        data: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit),
        },
      });
    } catch (error) {
      console.error("Get registrations error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
  async getPendaftaranById(req, res) {
    try {
      const user_id = req.user.id; // ambil dari JWT
      const { event_id } = req.params;

      if (!event_id) {
        return res
          .status(400)
          .json({ message: "ID pendaftaran harus disertakan" });
      }

      const pendaftaran = await db.PendaftaranKegiatan.findOne({
        where: { user_id, kegiatan_id: event_id }, // sesuaikan dengan migration
        include: [
          {
            model: db.Kegiatan,
            as: "kegiatan",
            include: [{ model: db.KategoriKegiatan, as: "kategori" }],
          },
          { model: db.DaftarHadir, as: "kehadiran" },
          { model: db.UserProgressEvent, as: "progress" },
        ],
        order: [["created_at", "DESC"]],
      });

      if (!pendaftaran) {
        return res.status(404).json({ message: "Pendaftaran tidak ditemukan" });
      }

      return res.json({ data: pendaftaran });
    } catch (error) {
      console.error("Get registration by ID error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async batalkanPendaftaran(req, res) {
    try {
      const { id } = req.params;
      const user_id = req.user.id;

      const pendaftaran = await db.PendaftaranKegiatan.findOne({
        where: { id, user_id },
      });

      if (!pendaftaran) {
        return res.status(404).json({ message: "Pendaftaran tidak ditemukan" });
      }

      // Cek apakah masih bisa dibatalkan (sebelum kegiatan dimulai)
      const kegiatan = await db.Kegiatan.findByPk(pendaftaran.kegiatan_id);
      const now = new Date();

      if (now >= new Date(kegiatan.waktu_mulai)) {
        return res.status(400).json({
          message:
            "Tidak dapat membatalkan pendaftaran setelah kegiatan dimulai",
        });
      }

      await pendaftaran.destroy();

      return res.json({ message: "Pendaftaran berhasil dibatalkan" });
    } catch (error) {
      console.error("Cancel registration error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async getPesertaKegiatan(req, res) {
    try {
      // Hanya admin dan panitia yang bisa mengakses
      if (!["admin", "panitia"].includes(req.user.role)) {
        return res.status(403).json({ message: "Akses ditolak" });
      }

      const { kegiatan_id } = req.params;
      const { status, page = 1, limit = 10 } = req.query;

      const whereCondition = { kegiatan_id };
      if (status) {
        whereCondition.status_pendaftaran = status;
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await db.PendaftaranKegiatan.findAndCountAll({
        where: whereCondition,
        include: [
          {
            model: db.User,
            as: "user",
            attributes: ["id", "nama_lengkap", "email", "no_handphone"],
          },
          { model: db.DaftarHadir, as: "kehadiran" },
        ],
        order: [["created_at", "DESC"]],
        limit: parseInt(limit),
        offset: offset,
      });

      return res.json({
        data: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit),
        },
      });
    } catch (error) {
      console.error("Get participants error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
};

export default pendaftaranController;
