import express from "express";
import { check } from "express-validator";
import authController from "../controllers/authController.js";
import {
  authMiddleware,
  regisMiddleware,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/register",
  [
    check("email", "Please include a valid email").isEmail(),
    check(
      "password",
      "Please enter a password with 6 or more characters"
    ).isLength({ min: 6 }),
  ],
  authController.register
);

router.post("/google/callback", authController.googleAuth);

router.post(
  "/login",
  [
    check("email", "Please include a valid email").isEmail(),
    check("password", "Password is required").exists(),
  ],
  authController.login
);

router.post(
  "/verify",
  regisMiddleware,
  [check("otp", "OTP is required").not().isEmpty()],
  authController.verifyAccount
);

router.post(
  "/resendotp",
  regisMiddleware,
  // [check("otp", "OTP is required").not().isEmpty()],
  authController.resendOtp
);

router.post(
  "/forgetpassword",
  authController.forgotPassword
);

router.post(  
  "/resetPassword",
  authController.resetPassword
);

export default router;
