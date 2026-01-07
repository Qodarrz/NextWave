// src/models/index.js
import pool from "../config/db.js";
import { Sequelize } from "sequelize";

import UserModel from "./usersModel.js";
import KategoriKegiatanModel from "./kategori_kegiatanModel.js";
import KegiatanModel from "./kegiatanModel.js";
import PendaftaranKegiatanModel from "./pendaftaran_kegiatanModel.js";
import DaftarHadirModel from "./absenModel.js";
import UserProgressEventModel from "./users_progressModel.js";
import EventCertificateTemplateModel from "./sertifikat_templateModel.js";
import CertificateVerificationModel from "./sertifikat_verifikasiModel.js";
import ActivityLogModel from "./activity_logModel.js";

// Import model komunitas
import CommunityPostModel from "./community_postsModel.js";
import PostImageModel from "./post_imagesModel.js";
import PostCommentModel from "./post_commentsModel.js";
import CommentImageModel from "./comment_imagesModel.js";
import PostLikeModel from "./post_likesModel.js";
import CommentLikeModel from "./comment_likesModel.js";

const User = UserModel(pool, Sequelize);
const KategoriKegiatan = KategoriKegiatanModel(pool, Sequelize);
const Kegiatan = KegiatanModel(pool, Sequelize);
const PendaftaranKegiatan = PendaftaranKegiatanModel(pool, Sequelize);
const DaftarHadir = DaftarHadirModel(pool, Sequelize);
const UserProgressEvent = UserProgressEventModel(pool, Sequelize);
const EventCertificateTemplate = EventCertificateTemplateModel(pool, Sequelize);
const CertificateVerification = CertificateVerificationModel(pool, Sequelize);
const ActivityLog = ActivityLogModel(pool, Sequelize);

// Model komunitas
const CommunityPost = CommunityPostModel(pool, Sequelize);
const PostImage = PostImageModel(pool, Sequelize);
const PostComment = PostCommentModel(pool, Sequelize);
const CommentImage = CommentImageModel(pool, Sequelize);
const PostLike = PostLikeModel(pool, Sequelize);
const CommentLike = CommentLikeModel(pool, Sequelize);

// === RELASI EXISTING (tetap sama) ===

// User relations
User.hasMany(PendaftaranKegiatan, { foreignKey: "user_id", as: "pendaftaran" });
User.hasMany(ActivityLog, { foreignKey: "user_id", as: "activity_logs" });
User.hasMany(Kegiatan, { foreignKey: "created_by", as: "kegiatan_dibuat" });

// Kategori relations
KategoriKegiatan.hasMany(Kegiatan, {
  foreignKey: "kategori_id",
  as: "kegiatan",
});

// Kegiatan relations
Kegiatan.belongsTo(KategoriKegiatan, {
  foreignKey: "kategori_id",
  as: "kategori",
});
Kegiatan.belongsTo(User, { foreignKey: "created_by", as: "creator" });
Kegiatan.hasMany(PendaftaranKegiatan, {
  foreignKey: "kegiatan_id",
  as: "pendaftaran",
});
Kegiatan.hasOne(EventCertificateTemplate, {
  foreignKey: "event_id",
  as: "certificate_template",
});

// Pendaftaran relations
PendaftaranKegiatan.belongsTo(User, { foreignKey: "user_id", as: "user" });
PendaftaranKegiatan.belongsTo(Kegiatan, {
  foreignKey: "kegiatan_id",
  as: "kegiatan",
});
PendaftaranKegiatan.hasOne(DaftarHadir, {
  foreignKey: "pendaftaran_id",
  as: "kehadiran",
});
PendaftaranKegiatan.hasOne(UserProgressEvent, {
  foreignKey: "pendaftaran_id",
  as: "progress",
});

// DaftarHadir relations
DaftarHadir.belongsTo(PendaftaranKegiatan, {
  foreignKey: "pendaftaran_id",
  as: "pendaftaran",
});

// UserProgressEvent relations
UserProgressEvent.belongsTo(PendaftaranKegiatan, {
  foreignKey: "pendaftaran_id",
  as: "pendaftaran",
});
UserProgressEvent.hasMany(CertificateVerification, {
  foreignKey: "certificate_id",
  as: "verifications",
});

// EventCertificateTemplate relations
EventCertificateTemplate.belongsTo(Kegiatan, {
  foreignKey: "event_id",
  as: "kegiatan",
});

// CertificateVerification relations
CertificateVerification.belongsTo(UserProgressEvent, {
  foreignKey: "certificate_id",
  as: "certificate",
});

// ActivityLog relations
ActivityLog.belongsTo(User, { foreignKey: "user_id", as: "user" });

// === RELASI KOMUNITAS BARU ===

// User - Community Relations
User.hasMany(CommunityPost, { foreignKey: "user_id", as: "community_posts" });
User.hasMany(PostComment, { foreignKey: "user_id", as: "post_comments" });
User.hasMany(PostLike, { foreignKey: "user_id", as: "post_likes" });
User.hasMany(CommentLike, { foreignKey: "user_id", as: "comment_likes" });

// Community Post Relations
CommunityPost.belongsTo(User, { foreignKey: "user_id", as: "user" });
CommunityPost.hasMany(PostImage, { foreignKey: "post_id", as: "images" });
CommunityPost.hasMany(PostComment, { foreignKey: "post_id", as: "comments" });
CommunityPost.hasMany(PostLike, { foreignKey: "post_id", as: "likes" });

// Post Image Relations
PostImage.belongsTo(CommunityPost, { foreignKey: "post_id", as: "post" });

// Post Comment Relations
PostComment.belongsTo(CommunityPost, { foreignKey: "post_id", as: "post" });
PostComment.belongsTo(User, { foreignKey: "user_id", as: "user" });
PostComment.belongsTo(PostComment, { 
  foreignKey: "parent_id", 
  as: "parent",
  constraints: false 
});
PostComment.hasMany(PostComment, { 
  foreignKey: "parent_id", 
  as: "replies" 
});
PostComment.hasMany(CommentImage, { 
  foreignKey: "comment_id", 
  as: "images" 
});
PostComment.hasMany(CommentLike, { 
  foreignKey: "comment_id", 
  as: "likes" 
});

// Comment Image Relations
CommentImage.belongsTo(PostComment, { 
  foreignKey: "comment_id", 
  as: "comment" 
});

// Post Like Relations
PostLike.belongsTo(CommunityPost, { foreignKey: "post_id", as: "post" });
PostLike.belongsTo(User, { foreignKey: "user_id", as: "user" });

// Comment Like Relations
CommentLike.belongsTo(PostComment, { foreignKey: "comment_id", as: "comment" });
CommentLike.belongsTo(User, { foreignKey: "user_id", as: "user" });

const db = {
  pool,
  sequelize: pool,
  Sequelize,
  User,
  KategoriKegiatan,
  Kegiatan,
  PendaftaranKegiatan,
  DaftarHadir,
  UserProgressEvent,
  EventCertificateTemplate,
  CertificateVerification,
  ActivityLog,
  // Model komunitas baru
  CommunityPost,
  PostImage,
  PostComment,
  CommentImage,
  PostLike,
  CommentLike,
};

export default db;