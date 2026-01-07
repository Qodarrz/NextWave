// routes/kategoriRoutes.js
import express from "express";
import { check } from "express-validator";
import kategoriController from "../controllers/kategori_kegiatanController.js";
import { authMiddleware, isAdminMiddleware } from "../middleware/authMiddleware.js";
// import { roleMiddleware } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", kategoriController.getAllKategori);

router.post(
  "/",
  authMiddleware,
  // isAdminMiddleware,
  [
    check("nama_kategori", "Nama kategori is required").not().isEmpty(),
  ],
  kategoriController.createKategori
);

router.put(
  "/:id",
  authMiddleware,
  isAdminMiddleware,
  kategoriController.updateKategori
);

router.delete(
  "/:id",
  authMiddleware,
  isAdminMiddleware,
  kategoriController.deleteKategori
);

export default router;