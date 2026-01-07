// models/kategoriModel.js
export default (sequelize, DataTypes) => {
  const KategoriKegiatan = sequelize.define(
    "KategoriKegiatan",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      nama_kategori: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      kategori_logo: {
        type: DataTypes.STRING,
      },
    },
    {
      tableName: "kategori_kegiatan",
      timestamps: true, // ✅ otomatis pakai created_at & updated_at
      underscored: true,
    }
  );

  return KategoriKegiatan;
};
