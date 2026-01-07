  import express from "express";
  import { check, validationResult } from "express-validator";
  import kegiatanController from "../controllers/kegiatanController.js";
  import { authMiddleware } from "../middleware/authMiddleware.js";
  import multer from "multer";

  const router = express.Router();
  const upload = multer();

  // Middleware untuk handle validasi
  const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  };

  // GET semua kegiatan
  router.get("/", kegiatanController.getAllKegiatan);
  router.get("/selesai", authMiddleware,kegiatanController.countEventAndCertificate);
  router.get("/search", kegiatanController.searchKegiatan);

  // GET berdasarkan slug (sudah diaktifkan)
  // router.get("/slug/:slug", kegiatanController.getKegiatanBySlug);

  // GET berdasarkan ID
  router.get("/:id", kegiatanController.getKegiatanById);

  // POST buat kegiatan baru
  router.post(
    "/",
    authMiddleware,
    upload.fields([
      { name: "flyer_kegiatan", maxCount: 1 },
      { name: "template_file", maxCount: 1 },
    ]),
    [
      check("judul_kegiatan", "Judul kegiatan is required").not().isEmpty(),
      check("waktu_mulai", "Waktu mulai is required").isISO8601().not().isEmpty(),
      check("waktu_berakhir", "Waktu berakhir is required").isISO8601().not().isEmpty(),
    ],
    validate,
    kegiatanController.createKegiatan
  );

  // PATCH update kegiatan
  router.patch(
    "/:id",
    authMiddleware,
    upload.fields([
      { name: "flyer_kegiatan", maxCount: 1 },
      { name: "template_file", maxCount: 1 },
    ]),
    [
      check("judul_kegiatan", "Judul kegiatan is required").optional().not().isEmpty(),
      check("waktu_mulai", "Waktu mulai harus format ISO8601")
        .optional()
        .isISO8601(),
      check("waktu_berakhir", "Waktu berakhir harus format ISO8601")
        .optional()
        .isISO8601(),
    ],
    validate,
    kegiatanController.updateKegiatan
  );

  // DELETE kegiatan
  router.delete("/:id", authMiddleware, kegiatanController.deleteKegiatan);

  // Export peserta
  router.get(
    "/:kegiatan_id/export-peserta",
    authMiddleware,
    kegiatanController.exportPeserta
  );

  // Statistik kegiatan (admin)
  router.get("/admin/statistik", authMiddleware, kegiatanController.getStatistik);

  export default router;
