// src/models/community_postsModel.js

export default (sequelize, DataTypes) => {
  const CommunityPost = sequelize.define(
    "CommunityPost",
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
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      post_type: {
        type: DataTypes.ENUM("thread", "question", "discussion"),
        defaultValue: "thread",
      },
      status: {
        type: DataTypes.ENUM("published", "draft", "archived", "deleted"),
        defaultValue: "published",
      },
      view_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      like_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      comment_count: {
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
      tableName: "community_posts",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      indexes: [
        {
          fields: ["user_id", "status"],
        },
        {
          fields: ["created_at"],
        },
      ],
    }
  );

  return CommunityPost;
};