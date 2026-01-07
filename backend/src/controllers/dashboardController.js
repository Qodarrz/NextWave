import db from "../models/index.js";

const dashboardController = {
  async getDashboardStats(req, res) {
    try {
      const userCount = await db.User.count();
      const eventCount = await db.Kegiatan.count();
      const kategoriCount = await db.KategoriKegiatan.count();

      return res.status(200).json({
        userCount,
        eventCount,
        kategoriCount,
      });
    } catch (error) {
      console.error("Get dashboard stats error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async getAllUsers(req, res) {
    try {
      const users = await db.User.findAll({});

      return res.status(200).json(users);
    } catch (error) {
      console.error("Get all users error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async getAllEvents(req, res) {
    try {
      const events = await db.Kegiatan.findAll({
        include: [
          { model: db.KategoriKegiatan, as: "kategori" },
          {
            model: db.User,
            as: "creator",
            attributes: ["id", "name", "email"],
          },
        ],
      });

      return res.status(200).json(events);
    } catch (error) {
      console.error("Get all events error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async getAllActivityLogs(req, res) {
    try {
      const logs = await db.ActivityLog.findAll({
        include: [
          {
            model: db.User,
            as: "user",
            attributes: ["id", "nama_lengkap", "email"], // info user
          },
        ],
        order: [["performed_at", "DESC"]], // urut dari terbaru
      });

      return res.status(200).json(logs);
    } catch (error) {
      console.error("Get all activity logs error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async getAllLokasiEvents(req, res) {
    try {
      const events = await db.Kegiatan.findAll({
        attributes: ["id", "judul_kegiatan", "lokasi_kegiatan", "nama_lokasi"],
      });
      return res.status(200).json(events);
    } catch (error) {
      console.error("Get all lokasi events error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async getUserStats(req, res) {
    try {
      const { Op } = db.Sequelize;
      const { period, startDate, endDate } = req.query;
      const today = new Date();
      let start, end;

      // Rentang custom
      if (startDate && endDate) {
        start = new Date(startDate);
        end = new Date(endDate);
      } else {
        // Default: hitung berdasarkan period
        if (period === "day") {
          start = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
          );
          end = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() + 1
          );
        } else if (period === "week") {
          const day = today.getDay();
          start = new Date(today);
          start.setDate(today.getDate() - day);
          start.setHours(0, 0, 0, 0);
          end = new Date(start);
          end.setDate(start.getDate() + 7);
        } else if (period === "month") {
          start = new Date(today.getFullYear(), today.getMonth(), 1);
          end = new Date(today.getFullYear(), today.getMonth() + 1, 1);
        } else if (period === "year") {
          start = new Date(today.getFullYear(), 0, 1);
          end = new Date(today.getFullYear() + 1, 0, 1);
        } else {
          return res.status(400).json({ message: "Invalid period" });
        }
      }

      const count = await db.User.count({
        where: { createdAt: { [Op.gte]: start, [Op.lt]: end } },
      });

      return res.status(200).json({ period: period || "custom", count });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },

  async getUserRegistrationStats(req, res) {
    try {
      const { Op } = db.Sequelize;
      const { period, startDate, endDate } = req.query;
      const today = new Date();
      let start, end;

      // Rentang custom
      if (startDate && endDate) {
        start = new Date(startDate);
        end = new Date(endDate);
      } else {
        // Default berdasarkan period
        if (period === "day") {
          start = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
          );
          end = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() + 1
          );
        } else if (period === "week") {
          const day = today.getDay(); // 0=Sun, 1=Mon
          start = new Date(today);
          start.setDate(today.getDate() - day);
          start.setHours(0, 0, 0, 0);
          end = new Date(start);
          end.setDate(start.getDate() + 7);
        } else if (period === "month") {
          start = new Date(today.getFullYear(), today.getMonth(), 1);
          end = new Date(today.getFullYear(), today.getMonth() + 1, 1);
        } else if (period === "year") {
          start = new Date(today.getFullYear(), 0, 1);
          end = new Date(today.getFullYear() + 1, 0, 1);
        } else {
          return res.status(400).json({ message: "Invalid period" });
        }
      }

      // User terdaftar dalam periode
      const registeredUsers = await db.User.count({
        include: [
          {
            model: db.PendaftaranKegiatan,
            as: "pendaftaran",
            required: true,
            where: { createdAt: { [Op.gte]: start, [Op.lt]: end } }, // filter by period
          },
        ],
      });

      const totalUsers = await db.User.count({
        where: { createdAt: { [Op.lt]: end } },
      });
      const notRegisteredUsers = totalUsers - registeredUsers;

      return res.status(200).json({
        period: period || "custom",
        registeredUsers,
        notRegisteredUsers,
      });
    } catch (error) {
      console.error("Get user registration stats error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
  async getEventStats(req, res) {
    try {
      const { Op } = db.Sequelize;
      const { period, startDate, endDate } = req.query;
      const today = new Date();
      let start, end;

      if (startDate && endDate) {
        start = new Date(startDate);
        end = new Date(endDate);
      } else {
        if (period === "day") {
          start = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
          );
          end = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() + 1
          );
        } else if (period === "week") {
          const day = today.getDay();
          start = new Date(today);
          start.setDate(today.getDate() - day);
          start.setHours(0, 0, 0, 0);
          end = new Date(start);
          end.setDate(start.getDate() + 7);
        } else if (period === "month") {
          start = new Date(today.getFullYear(), today.getMonth(), 1);
          end = new Date(today.getFullYear(), today.getMonth() + 1, 1);
        } else if (period === "year") {
          start = new Date(today.getFullYear(), 0, 1);
          end = new Date(today.getFullYear() + 1, 0, 1);
        } else {
          return res.status(400).json({ message: "Invalid period" });
        }
      }

      const count = await db.Kegiatan.count({
        where: { createdAt: { [Op.gte]: start, [Op.lt]: end } },
      });

      return res.status(200).json({ period: period || "custom", count });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
};

export default dashboardController;
