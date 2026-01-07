// authMiddleware.js

import jwt from "jsonwebtoken";
import config from "../config/db.js";
import db from "../models/index.js";

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // cek user di database
    const user = await db.User.scope("withSensitiveData").findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("Authentication error:", err);

    if (err.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ message: "Token expired, silahkan login kembali" });
    } else if (err.name === "JsonWebTokenError") {
      return res
        .status(401)
        .json({ message: "Token tidak valid, silahkan login ulang" });
    } else if (err.name === "NotBeforeError") {
      return res
        .status(401)
        .json({ message: "Token belum berlaku, coba lagi nanti" });
    }

    // fallback kalau error-nya aneh
    return res.status(500).json({ message: "Internal authentication error" });
  }
};

const regisMiddleware = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_EMAIL);
    const user = await db.User.scope("withSensitiveData").findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    req.user = user;
    next();
  } catch (err) {
    console.error("Authentication error:", err.message || err);
    res.status(401).json({ message: "Token is not valid" });
  }
};

const isAdminMiddleware = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied. Admins only." });
  }
  next();
};

export { authMiddleware, isAdminMiddleware, regisMiddleware };
