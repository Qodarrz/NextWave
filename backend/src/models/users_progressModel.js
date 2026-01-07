export default (sequelize, DataTypes) => {
  const UserProgressEvent = sequelize.define(
    "UserProgressEvent",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      pendaftaran_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
          model: "pendaftaran_kegiatan",
          key: "id",
        },
        onDelete: "CASCADE", // ✅ sesuai migration
      },
      is_completed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      certificate_url: {
        type: DataTypes.STRING,
      },
      certificate_data: {
        type: DataTypes.JSON,
      },
      certificate_id: {
        type: DataTypes.STRING,
        unique: true,
      },
    },
    {
      tableName: "user_progress_event",
      timestamps: true,
      underscored: true, // ✅ snake_case
    }
  );

  return UserProgressEvent;
};
