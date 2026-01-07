import express from "express";
import { check } from "express-validator";
import scanQR from "../controllers/absenController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/scanqr",
  authMiddleware,
  [check("event_id", "event_id wajib diisi").not().isEmpty()],
  scanQR
);
// router.post(
//   "/",
//   authMiddleware, // peserta harus login
//   [check("pendaftaran_id", "pendaftaran_id wajib diisi").not().isEmpty()],
//   daftarHadirController.create
// );

// router.get("/", authMiddleware, daftarHadirController.getAll);

// router.get("/:id", authMiddleware, daftarHadirController.getById);

// router.delete("/:id", authMiddleware, daftarHadirController.delete);

export default router;
