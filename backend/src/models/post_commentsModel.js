// src/models/post_commentsModel.js

export default (sequelize, DataTypes) => {
  const PostComment = sequelize.define(
    "PostComment",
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
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      parent_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: "post_comments",
          key: "id",
        },
      },
      depth: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: {
          min: 0,
          max: 3,
        },
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      like_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.ENUM("published", "deleted"),
        defaultValue: "published",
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
      tableName: "post_comments",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [
        {
          fields: ["post_id", "parent_id"],
        },
        {
          fields: ["post_id", "depth"],
        },
        {
          fields: ["user_id"],
        },
      ],
    }
  );

  return PostComment;
};