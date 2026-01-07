// src/models/post_imagesModel.js

export default (sequelize, DataTypes) => {
  const PostImage = sequelize.define(
    "PostImage",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      post_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "community_posts",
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
      image_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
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
      tableName: "post_images",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [
        {
          fields: ["post_id", "image_order"],
        },
      ],
    }
  );

  return PostImage;
};