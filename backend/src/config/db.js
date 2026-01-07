import mysql from "mysql2"; // 👈 ini penting
import { Sequelize } from "sequelize";
import fs from "fs";

const dialectOptions = {};

if (process.env.DB_SSL === "true") {
  try {
    const caCert = fs.readFileSync("./ca.pem").toString();
    dialectOptions.ssl = {
      require: true,
      rejectUnauthorized: true,
      ca: caCert,
    };
  } catch (err) {
    console.warn("⚠️ CA file not found, fallback to rejectUnauthorized:false");
    dialectOptions.ssl = {
      require: true,
      rejectUnauthorized: false,
    };
  }
}

const pool = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    dialect: "mysql",
    dialectModule: mysql, // 👈 ini yang bikin Sequelize pakai mysql2
    logging: false,
    dialectOptions,
    pool: {
      max: 20,
      min: 0,
      acquire: 10000,
      idle: 60000,
    },
  }
);

// Fungsi untuk cek koneksi
async function checkDatabaseConnection() {
  try {
    await pool.authenticate();
    console.log("✅ Database connected at:", new Date().toLocaleString());
  } catch (err) {
    console.error("❌ Database connection failed at:", new Date().toLocaleString());
    console.error(err);
  }
}

export default pool;
