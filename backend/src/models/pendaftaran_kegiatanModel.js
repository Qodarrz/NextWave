// models/pendaftaranModel.js
export default (sequelize, DataTypes) => {
  const PendaftaranKegiatan = sequelize.define(
    "PendaftaranKegiatan",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      kegiatan_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "kegiatan",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      status_pendaftaran: {
        type: DataTypes.ENUM(
          "terdaftar",
          "hadir",
          "tidak_hadir",
          "waiting_list"
        ),
        defaultValue: "terdaftar",
      },
    },
    {
      tableName: "pendaftaran_kegiatan",
      timestamps: true, // ✅ created_at & updated_at otomatis
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ["user_id", "kegiatan_id"],
        },
      ],
    }
  );

  return PendaftaranKegiatan;
};
