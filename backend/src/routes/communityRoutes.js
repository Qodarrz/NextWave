// src/routes/communityRoutes.js

import express from "express";
import { check, validationResult } from "express-validator";
import communityController from "../controllers/communityController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import multer from "multer";

const router = express.Router();
const upload = multer();

// Middleware untuk handle validasi
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// ===== POST ROUTES =====

// GET semua posts
router.get("/posts", communityController.getAllPosts);

// GET single post by ID
router.get("/posts/:id", communityController.getPostById);

// POST buat post baru
router.post(
  "/posts",
  authMiddleware,
  upload.fields([
    { name: "images", maxCount: 10 }
  ]),
  [
    check("title", "Title wajib diisi").not().isEmpty(),
    check("content", "Content wajib diisi").not().isEmpty(),
    check("post_type", "Post type harus thread, question, atau discussion")
      .optional()
      .isIn(["thread", "question", "discussion"])
  ],
  validate,
  communityController.createPost
);

// PUT update post
router.patch(
  "/posts/:id",
  authMiddleware,
  upload.fields([
    { name: "images", maxCount: 10 }
  ]),
  [
    check("id", "ID harus number").isInt({ min: 1 }),
    check("title", "Title wajib diisi").optional().not().isEmpty(),
    check("content", "Content wajib diisi").optional().not().isEmpty(),
    check("post_type", "Post type harus thread, question, atau discussion")
      .optional()
      .isIn(["thread", "question", "discussion"])
  ],
  validate,
  communityController.updatePost
);

// DELETE post
router.delete(
  "/posts/:id",
  authMiddleware,
  communityController.deletePost
);

// ===== COMMENT ROUTES =====

// POST buat comment baru
// POST buat comment baru
// POST buat comment baru (baik utama maupun reply)
router.post(
  "/comments/:post_id",
  authMiddleware,
  upload.fields([
    { name: "images", maxCount: 5 }
  ]),
  [
    check("post_id", "Post ID wajib diisi").isInt({ min: 1 }),
    check("content", "Content wajib diisi").not().isEmpty(),
    check("parent_id", "Parent ID harus number").optional().isInt({ min: 1 })
  ],
  validate,
  communityController.createComment
);

// PATCH update comment
router.patch(
  "/comments/:id",
  authMiddleware,
  [
    check("id", "ID harus number").isInt({ min: 1 }),
    check("content", "Content wajib diisi").not().isEmpty()
  ],
  validate,
  communityController.updateComment
);

// DELETE comment
router.delete(
  "/comments/:id",
  authMiddleware,
  communityController.deleteComment
);

// ===== LIKE ROUTES =====

// POST like/unlike post
router.post(
  "/posts/like",
  authMiddleware,
  [
    check("post_id", "Post ID wajib diisi").isInt({ min: 1 })
  ],
  validate,
  communityController.togglePostLike
);

// POST like/unlike comment
router.post(
  "/comments/like",
  authMiddleware,
  [
    check("comment_id", "Comment ID wajib diisi").isInt({ min: 1 })
  ],
  validate,
  communityController.toggleCommentLike
);

// ===== USER CONTENT ROUTES =====

// GET user's posts
router.get(
  "/user/posts",
  authMiddleware,
  communityController.getUserPosts
);

// GET user's comments
router.get(
  "/user/comments",
  authMiddleware,
  communityController.getUserComments
);

export default router;