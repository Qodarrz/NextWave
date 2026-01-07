import db from "../models/index.js";

export const activityService = {
  /**
   * Log aktivitas user ke tabel activity_logs
   * @param {number} userId
   * @param {string} activityType
   * @param {string|null} description
   * @param {Request|null} req - opsional, untuk ip & user-agent
   */
  async logActivity(userId, activityType, description = null, req = null) {
    // Ambil IP dan User-Agent jika req tersedia
    const ipAddress = req ? req.ip || req.headers["x-forwarded-for"] : null;
    const userAgent = req ? req.headers["user-agent"] : null;

    // Ambil nama lengkap user
    const user = await db.User.findByPk(userId);
    const namaLengkap = user ? user.nama_lengkap : null;

    // Siapkan data log
    const logData = {
      user_id: userId,
      nama_lengkap: namaLengkap,
      activity_type: activityType,
      description,
      ip_address: ipAddress,
      user_agent: userAgent,
    };

    // Debugging (opsional)
    console.log("DEBUG: data yang akan disimpan ke ActivityLog:", logData);

    // Simpan ke database dan kembalikan hasilnya
    const createdLog = await db.ActivityLog.create(logData);

    // Bisa lihat hasil yang sudah disimpan
    console.log("DEBUG: ActivityLog berhasil dibuat:", createdLog.toJSON());

    return createdLog;
  },
};
