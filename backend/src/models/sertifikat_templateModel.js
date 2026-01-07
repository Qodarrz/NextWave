// models/certificateTemplateModel.js
export default (sequelize, DataTypes) => {
  const EventCertificateTemplate = sequelize.define(
    "EventCertificateTemplate",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      event_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
          model: "kegiatan",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      template_url: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      mapping_schema: {
        type: DataTypes.JSON,
        allowNull: false,
      },
    },
    {
      tableName: "event_certificate_templates",
      timestamps: true,
      underscored: true,
    }
  );

  return EventCertificateTemplate;
};
