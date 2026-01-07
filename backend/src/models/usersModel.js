export default (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      nama_lengkap: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      no_handphone: {
        type: DataTypes.STRING,
        allowNull: true, // ✅ boleh null
        unique: true, // lebih simpel daripada pakai object
        validate: {
          is: /^[0-9]*$/, // ✅ hanya angka
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      role: {
        type: DataTypes.ENUM("admin", "user", "panitia"),
        allowNull: false,
        defaultValue: "user",
      },
      alamat: {
        type: DataTypes.TEXT,
      },
      pendidikan_terakhir: {
        type: DataTypes.ENUM(
          "SD/MI",
          "SMP/MTS",
          "SMA/SMK",
          "Diploma/Sarjana",
          "Lainnya"
        ),
      },
      status_akun: {
        type: DataTypes.ENUM("aktif", "belum-aktif", "suspended"),
        defaultValue: "belum-aktif",
      },
      otp: {
        type: DataTypes.STRING,
      },
      otp_expires: {
        type: DataTypes.DATE,
      },
      reset_password_token: {
        type: DataTypes.STRING,
      },
      reset_password_expires: {
        type: DataTypes.DATE,
      },
      last_activity: {
        type: DataTypes.DATE,
      },
      google_id: {
        type: DataTypes.STRING,
        allowNull: true, // bisa null kalau user daftar biasa
        unique: true, // wajib unik karena ini ID Google
      },
    },
    {
      tableName: "users",
      timestamps: true,
      underscored: true, // ✅ biar konsisten pakai snake_case
      defaultScope: {
        attributes: {
          exclude: [
            // "password",
            "otp",
            "reset_password_token",
            "reset_password_expires",
          ],
        },
      },
      scopes: {
        withSensitiveData: {
          attributes: {
            include: [
              "password",
              "otp",
              "reset_password_token",
              "reset_password_expires",
            ],
          },
        },
      },
    }
  );

  return User;
};
