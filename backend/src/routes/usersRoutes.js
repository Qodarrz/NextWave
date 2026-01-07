import express from "express";
import { check } from "express-validator";
import userController from "../controllers/usersController.js";
import {
  authMiddleware,
  isAdminMiddleware,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/me", authMiddleware, userController.getProfile);

router.patch(
  "/me",
  [check("no_handphone", "Phone number is required").not().isEmpty()],
  authMiddleware,
  userController.updateProfile
);

export default router;
