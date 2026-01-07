// src/controllers/communityController.js

import db from "../models/index.js";
import { put } from "@vercel/blob";

const {
  CommunityPost,
  PostImage,
  PostComment,
  CommentImage,
  PostLike,
  CommentLike,
  User,
} = db;

// ===== POST CONTROLLERS =====

// Create new post
export const createPost = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const { title, content, post_type = "thread" } = req.body;
    const user_id = req.user.id;

    if (!title || !content) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Title dan content harus diisi",
      });
    }

    const post = await CommunityPost.create(
      {
        user_id,
        title,
        content,
        post_type,
        status: "published",
      },
      { transaction: t }
    );

    // Handle image upload if exists
    if (req.files?.images) {
      const images = Array.isArray(req.files.images)
        ? req.files.images
        : [req.files.images];

      const imagePromises = images.map(async (file, index) => {
        const blob = await put(
          `community/posts/${Date.now()}-${file.originalname}`,
          file.buffer,
          { access: "public", contentType: file.mimetype }
        );

        return PostImage.create(
          {
            post_id: post.id,
            image_url: blob.url,
            image_thumbnail_url: blob.url, // Anda bisa generate thumbnail di sini jika perlu
            image_order: index,
          },
          { transaction: t }
        );
      });

      await Promise.all(imagePromises);
    }

    await t.commit();

    const postWithRelations = await CommunityPost.findByPk(post.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "nama_lengkap", "avatar_url"],
        },
        {
          model: PostImage,
          as: "images",
          attributes: ["id", "image_url", "image_thumbnail_url", "image_order"],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: "Post berhasil dibuat",
      data: postWithRelations,
    });
  } catch (error) {
    await t.rollback();
    console.error("Error creating post:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// Create comment
export const createComment = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const { post_id } = req.params;
    const { content, parent_id = null } = req.body; // Ambil dari body sekarang
    const user_id = req.user.id;

    console.log('Received data:', { post_id, parent_id, content, user_id });

    if (!post_id || !content) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Post ID dan content harus diisi",
      });
    }

    // Check if post exists
    const post = await CommunityPost.findByPk(post_id);
    if (!post) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Post tidak ditemukan",
      });
    }

    let depth = 0;

    // If it's a reply, calculate depth
    if (parent_id) {
      const parentComment = await PostComment.findByPk(parent_id);
      if (!parentComment) {
        await t.rollback();
        return res.status(404).json({
          success: false,
          message: "Komentar parent tidak ditemukan",
        });
      }

      depth = parentComment.depth + 1;

      // Validate depth limit
      if (depth > 3) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: "Tidak bisa reply lebih dari 3 level",
        });
      }
    }

    const comment = await PostComment.create(
      {
        post_id,
        user_id,
        parent_id,
        depth,
        content,
        status: "published",
      },
      { transaction: t }
    );

    // Handle comment images if exists
    if (req.files?.images) {
      const images = Array.isArray(req.files.images)
        ? req.files.images
        : [req.files.images];

      const imagePromises = images.map(async (file) => {
        const blob = await put(
          `community/comments/${Date.now()}-${file.originalname}`,
          file.buffer,
          { access: "public", contentType: file.mimetype }
        );

        return CommentImage.create(
          {
            comment_id: comment.id,
            image_url: blob.url,
            image_thumbnail_url: blob.url,
          },
          { transaction: t }
        );
      });

      await Promise.all(imagePromises);
    }

    // Update post comment count
    await CommunityPost.increment("comment_count", {
      where: { id: post_id },
      transaction: t,
    });

    await t.commit();

    const commentWithRelations = await PostComment.findByPk(comment.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "nama_lengkap", "avatar_url"],
        },
        {
          model: CommentImage,
          as: "images",
          attributes: ["id", "image_url", "image_thumbnail_url"],
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: "Komentar berhasil ditambahkan",
      data: commentWithRelations,
    });
  } catch (error) {
    await t.rollback();
    console.error("Error creating comment:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// Update post (dengan upload gambar baru)
export const updatePost = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const { id } = req.params;
    const { title, content, post_type, images_to_delete } = req.body;
    const user_id = req.user.id;

    const post = await CommunityPost.findOne({
      where: { id, user_id },
      include: [{ model: PostImage, as: "images" }],
    });

    if (!post) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Post tidak ditemukan atau anda tidak memiliki akses",
      });
    }

    await post.update(
      {
        title: title || post.title,
        content: content || post.content,
        post_type: post_type || post.post_type,
      },
      { transaction: t }
    );

    // Handle delete images
    if (images_to_delete) {
      const deleteIds = Array.isArray(images_to_delete)
        ? images_to_delete
        : [images_to_delete];
      await PostImage.destroy({
        where: { id: deleteIds, post_id: id },
        transaction: t,
      });
    }

    // Handle new image uploads
    if (req.files?.images) {
      const images = Array.isArray(req.files.images)
        ? req.files.images
        : [req.files.images];
      const currentImageCount = post.images ? post.images.length : 0;

      const imagePromises = images.map(async (file, index) => {
        const blob = await put(
          `community/posts/${Date.now()}-${file.originalname}`,
          file.buffer,
          { access: "public", contentType: file.mimetype }
        );

        return PostImage.create(
          {
            post_id: post.id,
            image_url: blob.url,
            image_thumbnail_url: blob.url,
            image_order: currentImageCount + index,
          },
          { transaction: t }
        );
      });

      await Promise.all(imagePromises);
    }

    await t.commit();

    const updatedPost = await CommunityPost.findByPk(id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "nama_lengkap", "avatar_url"],
        },
        {
          model: PostImage,
          as: "images",
          attributes: ["id", "image_url", "image_thumbnail_url", "image_order"],
        },
      ],
    });

    res.json({
      success: true,
      message: "Post berhasil diupdate",
      data: updatedPost,
    });
  } catch (error) {
    await t.rollback();
    console.error("Error updating post:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// Fungsi lainnya tetap sama...
export const getAllPosts = async (req, res) => {
  try {
    const post_type = req.query.post_type;

    const whereClause = { status: "published" };
    if (post_type) {
      whereClause.post_type = post_type;
    }

    const posts = await CommunityPost.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "nama_lengkap", "avatar_url"],
        },
        {
          model: PostImage,
          as: "images",
          attributes: ["id", "image_url", "image_thumbnail_url", "image_order"],
        },
        {
          model: PostComment,
          as: "comments",
          where: { depth: 0, status: "published" },
          required: false,
          attributes: ["id"],
        },
        {
          model: PostLike,
          as: "likes",
          attributes: ["id"],
        },
      ],
      order: [["created_at", "DESC"]],
      limit: 10, // batas maksimal 10 item
    });

    const formattedPosts = posts.map((post) => ({
      ...post.toJSON(),
      comment_count: post.comments ? post.comments.length : 0,
      like_count: post.likes ? post.likes.length : 0,
    }));

    res.json({
      success: true,
      data: formattedPosts,
      total_items: formattedPosts.length,
    });
  } catch (error) {
    console.error("Error getting posts:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};


// Get single post by ID
export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    // Increment view count
    await CommunityPost.increment("view_count", { where: { id } });

    const post = await CommunityPost.findByPk(id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "nama_lengkap", "avatar_url"],
        },
        {
          model: PostImage,
          as: "images",
          attributes: ["id", "image_url", "image_thumbnail_url", "image_order"],
        },
        {
          model: PostComment,
          as: "comments",
          where: { status: "published" },
          required: false,
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "nama_lengkap", "avatar_url"],
            },
            {
              model: CommentImage,
              as: "images",
              attributes: ["id", "image_url", "image_thumbnail_url"],
            },
            {
              model: CommentLike,
              as: "likes",
              attributes: ["id"],
              required: false,
            },
            {
              model: PostComment,
              as: "replies",
              where: { status: "published" },
              required: false,
              include: [
                {
                  model: User,
                  as: "user",
                  attributes: ["id", "nama_lengkap", "avatar_url"],
                },
                {
                  model: CommentImage,
                  as: "images",
                  attributes: ["id", "image_url", "image_thumbnail_url"],
                },
                {
                  model: CommentLike,
                  as: "likes",
                  attributes: ["id"],
                  required: false,
                },
              ],
            },
          ],
        },
        {
          model: PostLike,
          as: "likes",
          attributes: ["id", "user_id"],
          required: false,
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "nama_lengkap", "avatar_url"],
            },
          ],
        },
      ],
      order: [
        [{ model: PostComment, as: "comments" }, "created_at", "ASC"],
        [
          { model: PostComment, as: "comments" },
          { model: PostComment, as: "replies" },
          "created_at",
          "ASC",
        ],
      ],
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post tidak ditemukan",
      });
    }

    // Format comments with like counts
    const formattedPost = {
      ...post.toJSON(),
      comment_count: post.comments ? post.comments.length : 0,
      like_count: post.likes ? post.likes.length : 0,
      comments: post.comments
        ? post.comments.map((comment) => ({
            ...comment.toJSON(),
            like_count: comment.likes ? comment.likes.length : 0,
            replies: comment.replies
              ? comment.replies.map((reply) => ({
                  ...reply.toJSON(),
                  like_count: reply.likes ? reply.likes.length : 0,
                }))
              : [],
          }))
        : [],
    };

    res.json({
      success: true,
      data: formattedPost,
    });
  } catch (error) {
    console.error("Error getting post:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// Delete post (soft delete)
export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const post = await CommunityPost.findOne({
      where: { id, user_id },
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post tidak ditemukan atau anda tidak memiliki akses",
      });
    }

    await post.update({ status: "deleted" });

    res.json({
      success: true,
      message: "Post berhasil dihapus",
    });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// Update comment
export const updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const user_id = req.user.id;

    const comment = await PostComment.findOne({
      where: { id, user_id, status: "published" },
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Komentar tidak ditemukan atau anda tidak memiliki akses",
      });
    }

    await comment.update({ content });

    res.json({
      success: true,
      message: "Komentar berhasil diupdate",
      data: comment,
    });
  } catch (error) {
    console.error("Error updating comment:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// Delete comment (soft delete)
export const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const comment = await PostComment.findOne({
      where: { id, user_id },
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Komentar tidak ditemukan atau anda tidak memiliki akses",
      });
    }

    await comment.update({ status: "deleted" });

    // Decrement post comment count
    await CommunityPost.decrement("comment_count", {
      where: { id: comment.post_id },
    });

    res.json({
      success: true,
      message: "Komentar berhasil dihapus",
    });
  } catch (error) {
    console.error("Error deleting comment:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// ===== LIKE CONTROLLERS =====

// Like/unlike post
export const togglePostLike = async (req, res) => {
  try {
    const { post_id } = req.body;
    const user_id = req.user.id;

    if (!post_id) {
      return res.status(400).json({
        success: false,
        message: "Post ID harus diisi",
      });
    }

    // Check if post exists
    const post = await CommunityPost.findByPk(post_id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post tidak ditemukan",
      });
    }

    const existingLike = await PostLike.findOne({
      where: { post_id, user_id },
    });

    if (existingLike) {
      // Unlike
      await existingLike.destroy();
      await CommunityPost.decrement("like_count", { where: { id: post_id } });

      res.json({
        success: true,
        message: "Post diunlike",
        data: { liked: false },
      });
    } else {
      // Like
      await PostLike.create({ post_id, user_id });
      await CommunityPost.increment("like_count", { where: { id: post_id } });

      res.json({
        success: true,
        message: "Post dilike",
        data: { liked: true },
      });
    }
  } catch (error) {
    console.error("Error toggling post like:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// Like/unlike comment
export const toggleCommentLike = async (req, res) => {
  try {
    const { comment_id } = req.body;
    const user_id = req.user.id;

    if (!comment_id) {
      return res.status(400).json({
        success: false,
        message: "Comment ID harus diisi",
      });
    }

    // Check if comment exists
    const comment = await PostComment.findByPk(comment_id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Komentar tidak ditemukan",
      });
    }

    const existingLike = await CommentLike.findOne({
      where: { comment_id, user_id },
    });

    if (existingLike) {
      // Unlike
      await existingLike.destroy();
      await PostComment.decrement("like_count", { where: { id: comment_id } });

      res.json({
        success: true,
        message: "Komentar diunlike",
        data: { liked: false },
      });
    } else {
      // Like
      await CommentLike.create({ comment_id, user_id });
      await PostComment.increment("like_count", { where: { id: comment_id } });

      res.json({
        success: true,
        message: "Komentar dilike",
        data: { liked: true },
      });
    }
  } catch (error) {
    console.error("Error toggling comment like:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// ===== USER POSTS & COMMENTS =====

// Get user's posts
export const getUserPosts = async (req, res) => {
  try {
    const user_id = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: posts } = await CommunityPost.findAndCountAll({
      where: { user_id, status: "published" },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "nama_lengkap", "avatar_url"],
        },
        {
          model: PostImage,
          as: "images",
          attributes: ["id", "image_url", "image_thumbnail_url", "image_order"],
        },
        {
          model: PostComment,
          as: "comments",
          attributes: ["id"],
          required: false,
        },
        {
          model: PostLike,
          as: "likes",
          attributes: ["id"],
          required: false,
        },
      ],
      order: [["created_at", "DESC"]],
      limit,
      offset,
      distinct: true,
    });

    const formattedPosts = posts.map((post) => ({
      ...post.toJSON(),
      comment_count: post.comments ? post.comments.length : 0,
      like_count: post.likes ? post.likes.length : 0,
    }));

    res.json({
      success: true,
      data: formattedPosts,
      pagination: {
        current_page: page,
        total_pages: Math.ceil(count / limit),
        total_items: count,
        items_per_page: limit,
      },
    });
  } catch (error) {
    console.error("Error getting user posts:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// Get user's comments
export const getUserComments = async (req, res) => {
  try {
    const user_id = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: comments } = await PostComment.findAndCountAll({
      where: { user_id, status: "published" },
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "nama_lengkap", "avatar_url"],
        },
        {
          model: CommunityPost,
          as: "post",
          attributes: ["id", "title", "user_id"],
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "nama_lengkap"],
            },
          ],
        },
        {
          model: CommentImage,
          as: "images",
          attributes: ["id", "image_url", "image_thumbnail_url"],
        },
        {
          model: CommentLike,
          as: "likes",
          attributes: ["id"],
          required: false,
        },
      ],
      order: [["created_at", "DESC"]],
      limit,
      offset,
      distinct: true,
    });

    const formattedComments = comments.map((comment) => ({
      ...comment.toJSON(),
      like_count: comment.likes ? comment.likes.length : 0,
    }));

    res.json({
      success: true,
      data: formattedComments,
      pagination: {
        current_page: page,
        total_pages: Math.ceil(count / limit),
        total_items: count,
        items_per_page: limit,
      },
    });
  } catch (error) {
    console.error("Error getting user comments:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

export default {
  // Post controllers
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,

  // Comment controllers
  createComment,
  updateComment,
  deleteComment,

  // Like controllers
  togglePostLike,
  toggleCommentLike,

  // User content
  getUserPosts,
  getUserComments,
};
