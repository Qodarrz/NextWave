import db from "../models/index.js";
import { validationResult } from "express-validator";
import { Op } from "sequelize";
import slugify from "slugify";
import XLSX from "xlsx";
import { put } from "@vercel/blob";

const kegiatanController = {
  async countEventAndCertificate(req, res) {
    try {
      const userId = req.user.id || req.params.user_id;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: "User ID tidak ditemukan",
        });
      }

      // === 1. HITUNG SERTIFIKAT ===
      const totalCertificates = await db.UserProgressEvent.count({
        include: [
          {
            model: db.PendaftaranKegiatan,
            as: "pendaftaran",
            required: true,
            where: { user_id: userId },
          },
        ],
        where: {
          certificate_url: { [Op.ne]: null },
        },
      });

      // === 2. HITUNG EVENT SELESAI ===
      const totalCompletedEvents = await db.UserProgressEvent.count({
        include: [
          {
            model: db.PendaftaranKegiatan,
            as: "pendaftaran",
            required: true,
            where: { user_id: userId },
          },
        ],
        where: {
          is_completed: true,
        },
      });

      return res.json({
        success: true,
        data: {
          sertifikat: totalCertificates,
          event_selesai: totalCompletedEvents,
        },
      });
    } catch (error) {
      console.error("Error countEventAndCertificate:", error);
      return res.status(500).json({
        success: false,
        message: "Terjadi kesalahan server",
      });
    }
  },

  async createKegiatan(req, res) {
    const t = await db.sequelize.transaction();
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        kategori_id,
        judul_kegiatan,
        deskripsi_kegiatan,
        lokasi_kegiatan,
        nama_lokasi,
        waktu_mulai,
        waktu_berakhir,
        batas_pendaftaran,
        has_certificate,
        mapping_schema, // ✅ Ini sekarang berisi mapping schema, bukan gambar
        kuota_peserta = 0,
      } = req.body;

      let flyerUrl = null;
      let templateUrl = null;
      let bannerUrl = null;

      // Upload flyer
      if (req.files?.flyer_kegiatan?.[0]) {
        const flyer = req.files.flyer_kegiatan[0];
        const blob = await put(
          `flyer/${Date.now()}-${flyer.originalname}`,
          flyer.buffer,
          { access: "public", contentType: flyer.mimetype }
        );
        flyerUrl = blob.url;
      }

      // Upload banner
      if (req.files?.banner?.[0]) {
        const banner = req.files.banner[0];
        const blob = await put(
          `banner/${Date.now()}-${banner.originalname}`,
          banner.buffer,
          { access: "public", contentType: banner.mimetype }
        );
        bannerUrl = blob.url;
      }

      // ✅ Upload template image (HANYA GAMBAR, bukan bytecode)
      if (req.files?.template_file?.[0]) {
        const template = req.files.template_file[0];
        const blob = await put(
          `template/${Date.now()}-${template.originalname}`,
          template.buffer,
          { access: "public", contentType: template.mimetype }
        );
        templateUrl = blob.url;
      }

      // Buat kegiatan
      const kegiatan = await db.Kegiatan.create(
        {
          kategori_id,
          judul_kegiatan,
          deskripsi_kegiatan,
          lokasi_kegiatan,
          nama_lokasi,
          flyer_kegiatan: flyerUrl,
          banner: bannerUrl,
          waktu_mulai,
          waktu_berakhir,
          batas_pendaftaran,
          kuota_peserta: parseInt(kuota_peserta),
          peserta_terdaftar: 0,
          has_certificate: has_certificate || false,
          created_by: req.user.id,
        },
        { transaction: t }
      );

      let certificateTemplate = null;

      // ✅ Simpan template URL dan mapping schema (JSON)
      if (has_certificate && templateUrl) {
        certificateTemplate = await db.EventCertificateTemplate.create(
          {
            event_id: kegiatan.id,
            template_url: templateUrl, // URL gambar template
            mapping_schema: mapping_schema ? JSON.parse(mapping_schema) : null, // Data mapping sebagai JSON
          },
          { transaction: t }
        );
      }

      await t.commit();
      return res.status(201).json({
        message: "Kegiatan berhasil dibuat",
        data: {
          ...kegiatan.toJSON(),
          certificate_template: certificateTemplate || null,
        },
      });
    } catch (error) {
      await t.rollback();
      console.error("Create kegiatan error:", error);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  async getAllKegiatan(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        kategori,
        status,
        search,
        sortBy = "waktu_mulai",
        sortOrder = "DESC",
        show_all = false,
      } = req.query;

      const whereCondition = {};
      const includeCondition = [];

      // Filter by kategori
      if (kategori) {
        includeCondition.push({
          model: db.KategoriKegiatan,
          as: "kategori",
          where: {
            [Op.or]: [{ id: kategori }, { slug: kategori }],
          },
        });
      } else {
        includeCondition.push({
          model: db.KategoriKegiatan,
          as: "kategori",
        });
      }

      // Filter by status
      if (status) {
        whereCondition.status = status;
      }

      // Filter untuk tidak menampilkan kegiatan yang sudah selesai kecuali diminta
      if (!show_all) {
        whereCondition.waktu_berakhir = {
          [Op.gte]: new Date(),
        };
      }

      // Search by judul
      if (search) {
        whereCondition[Op.or] = [
          { judul_kegiatan: { [Op.like]: `%${search}%` } },
          { deskripsi_kegiatan: { [Op.like]: `%${search}%` } },
        ];
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await db.Kegiatan.findAndCountAll({
        where: whereCondition,
        include: [
          ...includeCondition,
          {
            model: db.User,
            as: "creator",
            attributes: ["id", "nama_lengkap"],
          },
        ],
        order: [[sortBy, sortOrder.toUpperCase()]],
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
      console.error("Get all kegiatan error:", error);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  async getKegiatanById(req, res) {
    try {
      const { id } = req.params;

      const kegiatan = await db.Kegiatan.findOne({
        where: { id },
        include: [
          {
            model: db.KategoriKegiatan,
            as: "kategori",
          },
          {
            model: db.User,
            as: "creator",
            attributes: ["id", "nama_lengkap", "email"],
          },
          {
            model: db.EventCertificateTemplate,
            as: "certificate_template",
          },
          {
            model: db.PendaftaranKegiatan,
            as: "pendaftaran",
            include: [
              {
                model: db.User,
                as: "user",
                attributes: ["id", "nama_lengkap", "email"],
              },
            ],
          },
        ],
      });

      if (!kegiatan) {
        return res.status(404).json({ message: "Kegiatan tidak ditemukan" });
      }

      // ✅ DITAMBAH: Hitung statistik kuota
      const terdaftarCount = await db.PendaftaranKegiatan.count({
        where: {
          kegiatan_id: id,
          status_pendaftaran: ["terdaftar", "hadir"],
        },
      });

      const waitingListCount = await db.PendaftaranKegiatan.count({
        where: {
          kegiatan_id: id,
          status_pendaftaran: "waiting_list",
        },
      });

      const kegiatanData = kegiatan.toJSON();
      kegiatanData.kuota_info = {
        terdaftar: terdaftarCount,
        waiting_list: waitingListCount,
        tersedia:
          kegiatan.kuota_peserta > 0
            ? Math.max(0, kegiatan.kuota_peserta - terdaftarCount)
            : "Unlimited",
      };

      return res.json({ data: kegiatanData });
    } catch (error) {
      console.error("Get kegiatan by id error:", error);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  async searchKegiatan(req, res) {
    try {
      const { q: searchQuery, page = 1, limit = 12 } = req.query;

      if (!searchQuery || searchQuery.trim() === "") {
        return res.status(400).json({
          message: "Query pencarian tidak boleh kosong",
        });
      }

      const whereCondition = {
        [Op.or]: [
          { judul_kegiatan: { [Op.like]: `%${searchQuery}%` } },
          { deskripsi_kegiatan: { [Op.like]: `%${searchQuery}%` } },
          { nama_lokasi: { [Op.like]: `%${searchQuery}%` } },
        ],
      };

      const offset = (page - 1) * limit;

      const { count, rows } = await db.Kegiatan.findAndCountAll({
        where: whereCondition,
        include: [
          {
            model: db.KategoriKegiatan,
            as: "kategori",
            attributes: ["id", "nama_kategori", "slug"],
          },
        ],
        order: [["waktu_mulai", "DESC"]],
        limit: parseInt(limit),
        offset: offset,
      });

      return res.json({
        message: "Pencarian berhasil",
        data: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: parseInt(limit),
        },
        searchQuery: searchQuery,
      });
    } catch (error) {
      console.error("Search kegiatan error:", error);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  async updateKegiatan(req, res) {
  const t = await db.sequelize.transaction();
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const {
      kategori_id,
      judul_kegiatan,
      deskripsi_kegiatan,
      lokasi_kegiatan,
      nama_lokasi,
      waktu_mulai,
      waktu_berakhir,
      batas_pendaftaran,
      has_certificate,
      mapping_schema,
      kuota_peserta = 0,
    } = req.body;

    const kegiatan = await db.Kegiatan.findByPk(id, {
      include: [
        {
          model: db.EventCertificateTemplate,
          as: "certificate_template",
        },
      ],
      transaction: t,
    });

    if (!kegiatan) {
      await t.rollback();
      return res.status(404).json({ message: "Kegiatan tidak ditemukan" });
    }

    // ✅ Validasi kuota
    if (kuota_peserta !== undefined) {
      const newKuota = parseInt(kuota_peserta);
      if (newKuota > 0 && newKuota < kegiatan.peserta_terdaftar) {
        await t.rollback();
        return res.status(400).json({
          message: `Kuota tidak boleh kurang dari jumlah peserta terdaftar (${kegiatan.peserta_terdaftar})`,
        });
      }
    }

   

    // Handle file uploads
    let flyerUrl = kegiatan.flyer_kegiatan;
    let bannerUrl = kegiatan.banner;
    let templateUrl = kegiatan.certificate_template?.template_url || null;

    // Upload flyer baru jika ada
    if (req.files?.flyer_kegiatan?.[0]) {
      const flyer = req.files.flyer_kegiatan[0];
      const blob = await put(
        `flyer/${Date.now()}-${flyer.originalname}`,
        flyer.buffer,
        { access: "public", contentType: flyer.mimetype }
      );
      flyerUrl = blob.url;
    }

    // Upload banner baru jika ada
    if (req.files?.banner?.[0]) {
      const banner = req.files.banner[0];
      const blob = await put(
        `banner/${Date.now()}-${banner.originalname}`,
        banner.buffer,
        { access: "public", contentType: banner.mimetype }
      );
      bannerUrl = blob.url;
    }

    // ✅ Upload template image baru jika ada
    if (req.files?.template_file?.[0]) {
      const template = req.files.template_file[0];
      const blob = await put(
        `template/${Date.now()}-${template.originalname}`,
        template.buffer,
        { access: "public", contentType: template.mimetype }
      );
      templateUrl = blob.url;
    }

    // Update data kegiatan
    const updateData = {
      ...(kategori_id && { kategori_id }),
      ...(judul_kegiatan && { judul_kegiatan }),
      ...(deskripsi_kegiatan && { deskripsi_kegiatan }),
      ...(lokasi_kegiatan && { lokasi_kegiatan }),
      ...(nama_lokasi && { nama_lokasi }),
      ...(waktu_mulai && { waktu_mulai }),
      ...(waktu_berakhir && { waktu_berakhir }),
      ...(batas_pendaftaran && { batas_pendaftaran }),
      ...(has_certificate !== undefined && { has_certificate }),
      ...(kuota_peserta !== undefined && { kuota_peserta: parseInt(kuota_peserta) }),
      flyer_kegiatan: flyerUrl,
      banner: bannerUrl,
    };

    await kegiatan.update(updateData, { transaction: t });

    // ✅ Handle certificate template update
    if (has_certificate !== undefined) {
      if (has_certificate) {
        // Jika sertifikat diaktifkan
        if (kegiatan.certificate_template) {
          // Update template yang sudah ada
          await db.EventCertificateTemplate.update(
            {
              template_url: templateUrl || kegiatan.certificate_template.template_url,
              mapping_schema: mapping_schema ? JSON.parse(mapping_schema) : kegiatan.certificate_template.mapping_schema,
            },
            {
              where: { event_id: id },
              transaction: t,
            }
          );
        } else if (templateUrl) {
          // Buat template baru jika belum ada
          await db.EventCertificateTemplate.create(
            {
              event_id: id,
              template_url: templateUrl,
              mapping_schema: mapping_schema ? JSON.parse(mapping_schema) : null,
            },
            { transaction: t }
          );
        }
      } else {
        // Jika sertifikat dinonaktifkan, hapus template
        if (kegiatan.certificate_template) {
          await db.EventCertificateTemplate.destroy({
            where: { event_id: id },
            transaction: t,
          });
        }
      }
    } else if (templateUrl || mapping_schema) {
      // Jika ada update template tanpa mengubah status has_certificate
      if (kegiatan.certificate_template) {
        await db.EventCertificateTemplate.update(
          {
            ...(templateUrl && { template_url: templateUrl }),
            ...(mapping_schema && { mapping_schema: JSON.parse(mapping_schema) }),
          },
          {
            where: { event_id: id },
            transaction: t,
          }
        );
      } else if (templateUrl && kegiatan.has_certificate) {
        // Buat template baru jika kegiatan sudah memiliki sertifikat tapi belum ada template
        await db.EventCertificateTemplate.create(
          {
            event_id: id,
            template_url: templateUrl,
            mapping_schema: mapping_schema ? JSON.parse(mapping_schema) : null,
          },
          { transaction: t }
        );
      }
    }

    // Ambil data terbaru dengan include template
    const updatedKegiatan = await db.Kegiatan.findByPk(id, {
      include: [
        {
          model: db.KategoriKegiatan,
          as: "kategori",
        },
        {
          model: db.EventCertificateTemplate,
          as: "certificate_template",
        },
      ],
      transaction: t,
    });

    await t.commit();
    
    return res.json({
      message: "Kegiatan berhasil diperbarui",
      data: updatedKegiatan,
    });
  } catch (error) {
    await t.rollback();
    console.error("Update kegiatan error:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
},

  async deleteKegiatan(req, res) {
    const t = await db.sequelize.transaction();
    try {
      const { id } = req.params;

      const kegiatan = await db.Kegiatan.findByPk(id, { transaction: t });

      if (!kegiatan) {
        await t.rollback();
        return res.status(404).json({ message: "Kegiatan tidak ditemukan" });
      }

      // ✅ DITAMBAH: Cek jika ada peserta terdaftar
      const pesertaCount = await db.PendaftaranKegiatan.count({
        where: { kegiatan_id: id },
        transaction: t,
      });

      if (pesertaCount > 0) {
        await t.rollback();
        return res.status(400).json({
          message: "Tidak dapat menghapus kegiatan yang sudah memiliki peserta",
        });
      }

      await kegiatan.destroy({ transaction: t });
      await t.commit();

      return res.json({ message: "Kegiatan berhasil dihapus" });
    } catch (error) {
      await t.rollback();
      console.error("Delete kegiatan error:", error);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  async exportPeserta(req, res) {
    try {
      const { kegiatan_id } = req.params;

      const kegiatan = await db.Kegiatan.findByPk(kegiatan_id);
      if (!kegiatan) {
        return res.status(404).json({ message: "Kegiatan tidak ditemukan" });
      }

      const peserta = await db.PendaftaranKegiatan.findAll({
        where: { kegiatan_id },
        include: [
          {
            model: db.User,
            as: "user",
            attributes: [
              "id",
              "nama_lengkap",
              "email",
              "no_handphone",
              "alamat",
              "pendidikan_terakhir",
            ],
          },
          {
            model: db.DaftarHadir,
            as: "kehadiran",
          },
        ],
        order: [["created_at", "DESC"]],
      });

      // Format data untuk Excel
      const data = peserta.map((item, index) => ({
        No: index + 1,
        "Nama Lengkap": item.user.nama_lengkap,
        Email: item.user.email,
        "No. Handphone": item.user.no_handphone,
        Alamat: item.user.alamat,
        "Pendidikan Terakhir": item.user.pendidikan_terakhir,
        "Status Pendaftaran": item.status_pendaftaran,
        "Status Kehadiran": item.kehadiran ? "Hadir" : "Tidak Hadir",
        "Waktu Kehadiran": item.kehadiran
          ? new Date(item.kehadiran.waktu_absen).toLocaleString("id-ID")
          : "-",
        "Tanggal Daftar": new Date(item.created_at).toLocaleString("id-ID"),
      }));

      // Buat workbook
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(data);

      // Set column widths
      const colWidths = [
        { wch: 5 }, // No
        { wch: 25 }, // Nama Lengkap
        { wch: 30 }, // Email
        { wch: 15 }, // No. Handphone
        { wch: 30 }, // Alamat
        { wch: 20 }, // Pendidikan Terakhir
        { wch: 20 }, // Status Pendaftaran
        { wch: 15 }, // Status Kehadiran
        { wch: 20 }, // Waktu Kehadiran
        { wch: 20 }, // Tanggal Daftar
      ];
      worksheet["!cols"] = colWidths;

      XLSX.utils.book_append_sheet(workbook, worksheet, "Peserta");

      // Generate buffer
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

      // Set headers
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=peserta-${kegiatan.slug || kegiatan_id}.xlsx`
      );

      return res.send(buffer);
    } catch (error) {
      console.error("Export peserta error:", error);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  async getStatistik(req, res) {
    try {
      const { tahun = new Date().getFullYear() } = req.query;

      const statistikKegiatan = await db.Kegiatan.findAll({
        attributes: [
          [db.sequelize.fn("MONTH", db.sequelize.col("waktu_mulai")), "bulan"],
          [db.sequelize.fn("COUNT", db.sequelize.col("id")), "jumlah"],
        ],
        where: db.sequelize.where(
          db.sequelize.fn("YEAR", db.sequelize.col("waktu_mulai")),
          tahun
        ),
        group: [db.sequelize.fn("MONTH", db.sequelize.col("waktu_mulai"))],
        raw: true,
      });

      const statistikPeserta = await db.PendaftaranKegiatan.findAll({
        attributes: [
          [db.sequelize.fn("MONTH", db.sequelize.col("created_at")), "bulan"],
          [db.sequelize.fn("COUNT", db.sequelize.col("id")), "jumlah"],
        ],
        where: db.sequelize.where(
          db.sequelize.fn("YEAR", db.sequelize.col("created_at")),
          tahun
        ),
        group: [db.sequelize.fn("MONTH", db.sequelize.col("created_at"))],
        raw: true,
      });

      // Top 10 kegiatan dengan peserta terbanyak
      const topKegiatan = await db.Kegiatan.findAll({
        attributes: [
          "id",
          "judul_kegiatan",
          "kuota_peserta",
          "peserta_terdaftar",
          [
            db.sequelize.fn("COUNT", db.sequelize.col("pendaftaran.id")),
            "total_pendaftar",
          ],
        ],
        include: [
          {
            model: db.PendaftaranKegiatan,
            as: "pendaftaran",
            attributes: [],
            required: false,
          },
        ],
        group: ["Kegiatan.id"],
        order: [[db.sequelize.literal("total_pendaftar"), "DESC"]],
        limit: 10,
        subQuery: false,
      });

      const totalKegiatan = await db.Kegiatan.count();
      const totalPeserta = await db.PendaftaranKegiatan.count();
      const totalHadir = await db.DaftarHadir.count();

      return res.json({
        statistik_kegiatan: statistikKegiatan,
        statistik_peserta: statistikPeserta,
        top_kegiatan: topKegiatan,
        total: {
          kegiatan: totalKegiatan,
          peserta: totalPeserta,
          hadir: totalHadir,
        },
      });
    } catch (error) {
      console.error("Get statistik error:", error);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  },

  async updateStatusPendaftaran(req, res) {
    const t = await db.sequelize.transaction();
    try {
      const { kegiatan_id, user_id, status } = req.body;

      const pendaftaran = await db.PendaftaranKegiatan.findOne({
        where: { kegiatan_id, user_id },
        transaction: t,
      });

      if (!pendaftaran) {
        await t.rollback();
        return res.status(404).json({ message: "Pendaftaran tidak ditemukan" });
      }

      if (
        status === "terdaftar" &&
        pendaftaran.status_pendaftaran === "waiting_list"
      ) {
        const kegiatan = await db.Kegiatan.findByPk(kegiatan_id, {
          transaction: t,
        });

        if (
          kegiatan.kuota_peserta > 0 &&
          kegiatan.peserta_terdaftar >= kegiatan.kuota_peserta
        ) {
          await t.rollback();
          return res.status(400).json({
            message: "Kuota sudah penuh, tidak dapat mengubah status",
          });
        }

        await kegiatan.update(
          {
            peserta_terdaftar: db.sequelize.literal("peserta_terdaftar + 1"),
          },
          { transaction: t }
        );
      }

      await pendaftaran.update(
        { status_pendaftaran: status },
        { transaction: t }
      );
      await t.commit();

      return res.json({
        message: "Status pendaftaran berhasil diperbarui",
        data: pendaftaran,
      });
    } catch (error) {
      await t.rollback();
      console.error("Update status pendaftaran error:", error);
      return res.status(500).json({
        message: "Internal server error",
        error: error.message,
      });
    }
  },
};

export default kegiatanController;
