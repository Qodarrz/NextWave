// routes/pendaftaranRoutes.js
import express from "express";
import { check } from "express-validator";
import pendaftaranController from "../controllers/pendaftaran_kegiatanController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Route untuk user mendaftar kegiatan
router.post(
  "/daftar",
  authMiddleware, 
  [
    check("kegiatan_id", "Kegiatan ID is required").isInt(),
  ],
  pendaftaranController.daftarKegiatan
);

router.get(
  "/my-registrations",
  authMiddleware,
  pendaftaranController.getPendaftaranByUser
);
router.get(
  "/my-registrations/:event_id",
  authMiddleware,
  pendaftaranController.getPendaftaranById
);

router.delete(
  "/:id/batalkan",
  authMiddleware,
  pendaftaranController.batalkanPendaftaran
);

router.get(
  "/kegiatan/:kegiatan_id/peserta",
  authMiddleware,
  pendaftaranController.getPesertaKegiatan
);

export default router;