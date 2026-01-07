// src/routes/exportRoutes.js
import express from 'express';
import ExportController from '../controllers/exportbycsvController.js';

const router = express.Router();

// ✅ ENDPOINT SIMPLE - Langsung download CSV ketika diakses

router.get('/users', ExportController.exportUsers);

router.get('/kegiatan', ExportController.exportKegiatan);

// Export Pendaftaran
router.get('/pendaftaran', ExportController.exportPendaftaran);

// Export Community Posts
router.get('/community-posts', ExportController.exportCommunityPosts);

// Export Statistics
router.get('/statistics', ExportController.exportStatistics);

// Export Event Participants by eventId
router.get('/event-participants/:eventId', ExportController.exportEventParticipants);

export default router;