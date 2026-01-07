// models/daftarHadirModel.js
export default (sequelize, DataTypes) => {
  const DaftarHadir = sequelize.define(
    "DaftarHadir",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      pendaftaran_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "pendaftaran_kegiatan",
          key: "id",
        },
        onDelete: "CASCADE",
        unique: true, // ✅ satu absensi hanya untuk satu pendaftaran
      },
      waktu_absen: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      ip_address: {
        type: DataTypes.STRING,
      },
      user_agent: {
        type: DataTypes.STRING,
      },
    },
    {
      tableName: "daftar_hadir",
      timestamps: false,
      underscored: true,
    }
  );

  return DaftarHadir;
};
