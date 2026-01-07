import db from "../models/index.js";
import { validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendOtpEmail } from "../helper/mailotp.js";
import { sendResetPasswordEmail } from "../helper/mailresetpass.js";
import { hashedPassword, generateOtp } from "../helper/authhelper.js";
import { activityService } from "../helper/activitylogs.js";
import moment from "moment-timezone";

import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client({
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
});

const authController = {
  async googleAuth(req, res) {
    try {
      const { code, redirect_uri } = req.body;
      if (!code || !redirect_uri) {
        return res
          .status(400)
          .json({ message: "Missing code or redirect_uri" });
      }

      // tukar CODE → TOKEN Google
      const { tokens } = await googleClient.getToken({
        code,
        redirect_uri,
      });

      const idToken = tokens.id_token;
      if (!idToken)
        return res.status(400).json({ message: "No id_token returned" });

      // verifikasi id_token
      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      const googleId = payload.sub;
      const email = payload.email;
      const name = payload.name;
      const avatar = payload.picture;

      // cek by google_id / email
      let user = await db.User.findOne({ where: { google_id: googleId } });
      if (!user) user = await db.User.findOne({ where: { email } });

      // auto-create user baru kalau belum ada
      if (!user) {
        user = await db.User.create({
          nama_lengkap: name,
          email,
          google_id: googleId,
          avatar_url: avatar,
          status_akun: "aktif",
          password: null, // <= penting
        });
      } else {
        // update data jika berubah
        await user.update({
          google_id: googleId,
          avatar_url: avatar,
          nama_lengkap: name,
          status_akun: "aktif",
          last_activity: new Date(),
        });
      }

      // generate JWT internal
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "8h" }
      );

      await activityService.logActivity(
        user.id,
        "login",
        "User berhasil login via Oauth Google",
        req
      );

      return res.json({
        message: "Google login successful",
        token,
        user: {
          id: user.id,
          nama_lengkap: user.nama_lengkap,
          email: user.email,
          avatar_url: user.avatar_url,
          role: user.role,
        },
      });
    } catch (err) {
      console.error(
        "GOOGLE AUTH ERROR:",
        err.response?.data || err.message || err
      );
      return res.status(500).json({ message: "Google auth failed" });
    }
  },

  async register(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { nama_lengkap, email, password } = req.body;

      let validationErrors = [];

      if (!nama_lengkap) {
        validationErrors.push({
          field: "nama_lengkap",
          message: "Nama lengkap wajib diisi",
        });
      }

      if (!email) {
        validationErrors.push({
          field: "email",
          message: "Email wajib diisi",
        });
      }

      if (!password) {
        validationErrors.push({
          field: "password",
          message: "Password wajib diisi",
        });
      }

      if (nama_lengkap) {
        const existingName = await db.User.findOne({ where: { nama_lengkap } });
        if (existingName) {
          validationErrors.push({
            field: "nama_lengkap",
            message: "Nama lengkap sudah terdaftar",
          });
        }
      }

      if (email) {
        const existingUser = await db.User.findOne({ where: { email } });
        if (existingUser) {
          validationErrors.push({
            field: "email",
            message: "Email sudah terdaftar",
          });
        }
      }

      if (validationErrors.length > 0) {
        return res.status(400).json({ errors: validationErrors });
      }

      const user = await db.User.create({
        nama_lengkap,
        email,
        password: await hashedPassword(password),
        no_handphone: null,
        alamat: null,
        pendidikan_terakhir: null,
        role: "user",
        otp: generateOtp(),
        otp_expires: new Date(Date.now() + 5 * 60 * 1000),
        status_akun: "belum-aktif",
      });

      await sendOtpEmail(user.email, user.otp);

      const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET_EMAIL, {
        expiresIn: "1h",
      });

      await activityService.logActivity(
        user.id,
        "registration",
        "User berhasil registrasi manual akun",
        req
      );

      return res.status(201).json({
        message: "User registered successfully. Please verify your account.",
        token,
        user: {
          id: user.id,
          nama_lengkap: user.nama_lengkap,
          email: user.email,
          role: user.role,
          status_akun: user.status_akun,
        },
      });
    } catch (error) {
      console.error("Registration error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async verifyAccount(req, res) {
    try {
      const { otp } = req.body;
      const userId = req.user.id;

      const user = await db.User.scope("withSensitiveData").findByPk(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.otp_expires && new Date() > user.otp_expires) {
        return res.status(400).json({ message: "OTP telah kadaluarsa" });
      }

      if (user.otp !== otp) {
        return res.status(400).json({ message: "Invalid OTP" });
      }

      await user.update({
        status_akun: "aktif",
        otp: null,
        otp_expires: null,
      });

      await activityService.logActivity(
        user.id,
        "verifikasi otp",
        "User berhasil verifikasi otp",
        req
      );

      return res.json({ message: "Account verified successfully" });
    } catch (error) {
      console.error("Verification error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async login(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email, password } = req.body;

      const user = await db.User.scope("withSensitiveData").findOne({
        where: { email },
      });

      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (user.status_akun !== "aktif") {
        return res.status(403).json({
          message:
            "Akun Tidak Aktif Silahkan Cek Email Anda Dan Verifikasi Akun Anda",
        });
      }

      await user.update({ last_activity: new Date() });

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "8h" }
      );

      await activityService.logActivity(
        user.id,
        "login",
        "User berhasil login manual",
        req
      );

      return res.json({
        message: "Login successful",
        token,
        user: {
          id: user.id,
          nama_lengkap: user.nama_lengkap,
          email: user.email,
          no_handphone: user.no_handphone,
          role: user.role,
          status_akun: user.status_akun,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async resendOtp(req, res) {
    try {
      const userId = req.user.id;

      const user = await db.User.scope("withSensitiveData").findByPk(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const newOtp = generateOtp();
      await user.update({
        otp: newOtp,
        otp_expires: new Date(Date.now() + 5 * 60 * 1000),
      });

      await sendOtpEmail(user.email, newOtp);

      await activityService.logActivity(
        user.id,
        "meminta otp",
        "User berhasil meminta otp",
        req
      );

      return res.json({ message: "OTP telah dikirim ulang" });
    } catch (error) {
      console.error("Resend OTP error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async forgotPassword(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email } = req.body;

      const user = await db.User.findOne({ where: { email } });

      if (!user) {
        return res.json({
          message: "Jika email terdaftar, tautan reset password akan dikirim",
        });
      }

      // generate JWT reset token
      const resetToken = jwt.sign(
        { id: user.id },
        process.env.JWT_SECRET_RESET,
        { expiresIn: "1h" } // 1 jam
      );

      // simpan expiry pakai WIB (UTC+7)
      const expiresAt = moment().tz("Asia/Jakarta").add(1, "hour").toDate();

      await user.update({
        reset_password_token: resetToken,
        reset_password_expires: expiresAt,
      });

      await sendResetPasswordEmail(user.email, resetToken);

      await activityService.logActivity(
        user.id,
        "meminta reset password",
        "User berhasil meminta reset password",
        req
      );

      return res.json({
        message: "Tautan reset password telah dikirim ke email Anda",
      });
    } catch (error) {
      console.error("Forgot password error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  // RESET PASSWORD
 async resetPassword(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    // const token = req.query.token; // ✅ ambil token dari query
    const { token, newPassword, confirmPassword } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Token tidak disertakan" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Password dan konfirmasi password tidak cocok",
      });
    }

    // ambil user sesuai token dan cek expiry di DB
    const user = await db.User.scope("withSensitiveData").findOne({
      where: {
        reset_password_token: token,
        reset_password_expires: { [db.Sequelize.Op.gt]: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({
        message: "Token tidak valid atau telah kadaluarsa",
      });
    }

    const hashedNewPassword = await hashedPassword(newPassword);

    await user.update({
      password: hashedNewPassword,
      reset_password_token: null,
      reset_password_expires: null,
      last_activity: new Date(),
    });

    return res.json({
      message: "Password berhasil direset. Silakan login dengan password baru",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}
,
  async changePassword(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { currentPassword, newPassword, confirmPassword } = req.body;
      const userId = req.user.id;

      if (newPassword !== confirmPassword) {
        return res.status(400).json({
          message: "Password baru dan konfirmasi password tidak cocok",
        });
      }

      const user = await db.User.scope("withSensitiveData").findByPk(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({
          message: "Password saat ini tidak sesuai",
        });
      }

      const hashedNewPassword = await hashedPassword(newPassword);

      await user.update({
        password: hashedNewPassword,
        last_activity: new Date(),
      });

      await activityService.logActivity(
        user.id,
        "password change",
        "User berhasil mengubah password",
        req
      );

      return res.json({
        message: "Password berhasil diubah",
      });
    } catch (error) {
      console.error("Change password error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
};

export default authController;
