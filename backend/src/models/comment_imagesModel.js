// src/models/comment_imagesModel.js

export default (sequelize, DataTypes) => {
  const CommentImage = sequelize.define(
    "CommentImage",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      comment_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "post_comments",
          key: "id",
        },
      },
      image_url: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },
      image_thumbnail_url: {
        type: DataTypes.STRING(500),
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "comment_images",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [
        {
          fields: ["comment_id"],
        },
      ],
    }
  );

  return CommentImage;
};