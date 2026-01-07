// routes/certificateRoutes.js
import express from "express";
import claimCertificate from "../controllers/claim_certificateController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { body } from "express-validator";
const router = express.Router();

// Get semua sertifikat by user_id
router.get("/user", authMiddleware, claimCertificate.getCertificatesByUserId);

// Get detail sertifikat
router.get("/:certificate_id", claimCertificate.getCertificateDetail);

// Claim/download sertifikat
router.post(
  "/claim",
  authMiddleware,
  [
    body("pendaftaran_id")
      .isInt()
      .withMessage("Pendaftaran ID harus berupa angka"),
  ],
  claimCertificate.claimCertificate
);

// Get claim statistics
router.get(
  "/user/:user_id/stats",
  authMiddleware,
  claimCertificate.getClaimStats
);

// Download sertifikat by ID (UserProgressEvent id)
router.get(
  "/:id/download",
  authMiddleware,
  claimCertificate.downloadCertificate
);

// Download sertifikat by certificate_id
router.get(
  "/:certificate_id/download-file",
  authMiddleware,
  claimCertificate.downloadCertificateById
);

// Get claim statistics
router.get(
  "/user/:user_id/stats",
  authMiddleware,
  claimCertificate.getClaimStats
);

export default router;
