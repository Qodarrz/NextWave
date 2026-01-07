// models/certificateVerificationModel.js
export default (sequelize, DataTypes) => {
  const CertificateVerification = sequelize.define(
    "CertificateVerification",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      certificate_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "user_progress_event",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      verification_time: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      verifier_ip: {
        type: DataTypes.STRING,
      },
      verifier_user_agent: {
        type: DataTypes.STRING,
      },
    },
    {
      tableName: "certificate_verification",
      timestamps: false,
      underscored: true,
    }
  );

  return CertificateVerification;
};
