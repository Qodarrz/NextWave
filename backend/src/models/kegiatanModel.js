// models/kegiatanModel.js
export default (sequelize, DataTypes) => {
  const Kegiatan = sequelize.define(
    "Kegiatan",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      kategori_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: "kategori_kegiatan",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      judul_kegiatan: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      deskripsi_kegiatan: {
        type: DataTypes.TEXT,
      },
      lokasi_kegiatan: {
        type: DataTypes.JSON, // ✅ sesuai migration
      },
      nama_lokasi: {
        type: DataTypes.STRING, // ✅ ditambahkan
      },
      flyer_kegiatan: {
        type: DataTypes.STRING,
      },
      waktu_mulai: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      waktu_berakhir: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      batas_pendaftaran: {
        type: DataTypes.DATE,
      },
      kuota_peserta: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      has_certificate: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      status: {
        type: DataTypes.ENUM(
          "draft",
          "published",
          "berlangsung",
          "selesai",
          "dibatalkan"
        ),
        defaultValue: "draft",
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
    },
    {
      tableName: "kegiatan",
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ["waktu_mulai", "status"] },
        { fields: ["judul_kegiatan"] },
        { fields: ["kategori_id"] },
        { fields: ["created_by"] }, // ✅ tambahan
      ],
    }
  );

  // ✅ Hook untuk auto-update status event
  Kegiatan.beforeSave(async (kegiatan) => {
    const now = new Date();
    const mulai = new Date(kegiatan.waktu_mulai);
    const berakhir = new Date(kegiatan.waktu_berakhir);

    if (kegiatan.status !== "dibatalkan") {
      if (now > berakhir) {
        kegiatan.status = "selesai";
      } else if (now >= mulai && now <= berakhir) {
        kegiatan.status = "berlangsung";
      } else if (kegiatan.status === "draft" && now < mulai) {
        kegiatan.status = "published";
      }
    }

    if (!kegiatan.batas_pendaftaran) {
      kegiatan.batas_pendaftaran = mulai;
    }
  });

  return Kegiatan;
};
