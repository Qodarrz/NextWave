import db from "../models/index.js";
import { validationResult } from "express-validator";
import slugify from "slugify";

const kategoriController = {
  async createKategori(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { nama_kategori, kategori_logo } = req.body;

      const slug = slugify(nama_kategori, { lower: true, strict: true });

      const existingKategori = await db.KategoriKegiatan.findOne({
        where: { slug },
      });

      if (existingKategori) {
        return res.status(400).json({
          message: "Kategori sudah ada",
        });
      }

      // kalau belum ada → buat baru
      const kategori = await db.KategoriKegiatan.create({
        nama_kategori,
        slug,
        kategori_logo,
      });

      return res.status(201).json({
        message: "Kategori berhasil dibuat",
        data: kategori,
      });
    } catch (error) {
      console.error("Create kategori error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
  async getAllKategori(req, res) {
    try {
      const kategories = await db.KategoriKegiatan.findAll({
        include: [
          {
            model: db.Kegiatan,
            as: "kegiatan",
            attributes: ["id"],
          },
        ],
      });

      return res.json({ data: kategories });
    } catch (error) {
      console.error("Get all kategori error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async updateKategori(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { id } = req.params;
      const { nama_kategori, kategori_logo } = req.body;

      const kategori = await db.KategoriKegiatan.findByPk(id);

      if (!kategori) {
        return res.status(404).json({ message: "Kategori tidak ditemukan" });
      }

      let slug = kategori.slug;
      if (nama_kategori && nama_kategori !== kategori.nama_kategori) {
        slug = slugify(nama_kategori, { lower: true, strict: true });
      }

      await kategori.update({
        nama_kategori: nama_kategori || kategori.nama_kategori,
        slug,
        kategori_logo: kategori_logo || kategori.kategori_logo,
      });

      return res.json({
        message: "Kategori berhasil diperbarui",
        data: kategori,
      });
    } catch (error) {
      console.error("Update kategori error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async deleteKategori(req, res) {
    try {
      const { id } = req.params;

      const kategori = await db.KategoriKegiatan.findByPk(id);

      if (!kategori) {
        return res.status(404).json({ message: "Kategori tidak ditemukan" });
      }

      const kegiatanCount = await db.Kegiatan.count({
        where: { kategori_id: id },
      });

      if (kegiatanCount > 0) {
        return res.status(400).json({
          message:
            "Tidak dapat menghapus kategori yang masih digunakan oleh kegiatan",
        });
      }

      await kategori.destroy();

      return res.json({ message: "Kategori berhasil dihapus" });
    } catch (error) {
      console.error("Delete kategori error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
};

export default kategoriController;
