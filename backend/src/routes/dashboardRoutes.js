import express from "express";
import dashboardController from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/stats", dashboardController.getDashboardStats);
router.get("/users", dashboardController.getAllUsers);
router.get("/events", dashboardController.getAllEvents);
router.get("/activity-logs", dashboardController.getAllActivityLogs);
router.get("/event/lokasi", dashboardController.getAllLokasiEvents);
router.get("/eventstats", dashboardController.getEventStats);
router.get("/userstats", dashboardController.getUserRegistrationStats);

export default router;
