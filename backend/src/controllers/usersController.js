// src/controllers/userController.js
import db from "../models/index.js";
import { validationResult } from "express-validator";
import bcrypt from "bcryptjs";

const userController = {
  async getProfile(req, res) {
    try {
      const userId = req.user.id;
      const user = await db.User.findByPk(userId, {
        attributes: { exclude: ['password', 'otp', 'reset_password_token'] }
      });

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.json(user);
    } catch (error) {
      console.error("Get profile error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async updateProfile(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const userId = req.user.id;
      const { nama_lengkap, no_handphone, alamat, pendidikan_terakhir } = req.body;

      const user = await db.User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if phone number already exists (excluding current user)
      if (no_handphone && no_handphone !== user.no_handphone) {
        const existingNumber = await db.User.findOne({ 
          where: { no_handphone },
          attributes: ['id']
        });
        
        if (existingNumber && existingNumber.id !== userId) {
          return res.status(400).json({ message: "Nomor handphone sudah terdaftar" });
        }
      }

      await user.update({
        nama_lengkap,
        no_handphone,
        alamat,
        pendidikan_terakhir,
      });

      // Exclude sensitive data from response
      const userResponse = await db.User.findByPk(userId, {
        attributes: { exclude: ['password', 'otp', 'reset_password_token'] }
      });

      return res.json({ 
        message: "Profile updated successfully", 
        user: userResponse 
      });
    } catch (error) {
      console.error("Update profile error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async changePassword(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;

      const user = await db.User.scope("withSensitiveData").findByPk(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      user.password = await bcrypt.hash(newPassword, 12);
      await user.save();

      return res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Change password error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
};

export default userController;