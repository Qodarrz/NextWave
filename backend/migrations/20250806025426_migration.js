// migrations/YYYYMMDDHHMMSS_create_all_tables.js

export async function up(knex) {
  return (
    knex.schema

      .createTable("users", function (table) {
        table.increments("id").primary();
        table.string("nama_lengkap").notNullable();
        table.string("email").notNullable().unique();
        table.string("no_handphone");
        table.string("password").nullable();
        table
          .enu("role", ["admin", "user", "panitia"])
          .notNullable()
          .defaultTo("user");
        table.text("alamat");
        table.enu("pendidikan_terakhir", [
          "SD/MI",
          "SMP/MTS",
          "SMA/SMK",
          "Diploma/Sarjana",
          "Lainnya",
        ]);
        table
          .enu("status_akun", ["aktif", "belum-aktif", "suspended"])
          .defaultTo("belum-aktif");
        table.string("otp");
        table.datetime("otp_expires");
        table.string("reset_password_token");
        table.datetime("reset_password_expires");
        table.datetime("last_activity");
        table.timestamps(true, true);
        table.string("google_id").unique();
        table.string("avatar_url");

        table.index(["email", "nama_lengkap"]);
      })

      .createTable("activity_logs", function (table) {
        table.increments("id").primary();
        table
          .integer("user_id")
          .unsigned()
          .references("id")
          .inTable("users")
          .onDelete("CASCADE");
        table.string("nama_lengkap");
        table.string("activity_type").notNullable();
        table.string("description");
        table.string("ip_address");
        table.string("user_agent");
        table.timestamp("performed_at").defaultTo(knex.fn.now());
        table.index(["user_id", "performed_at"]);
      })

      // === KATEGORI KEGIATAN ===
      .createTable("kategori_kegiatan", function (table) {
        table.increments("id").primary();
        table.string("nama_kategori").notNullable();
        table.string("slug").notNullable().unique();
        table.string("kategori_logo");
        table.timestamps(true, true);
      })

      // === KEGIATAN ===
      .createTable("kegiatan", function (table) {
        table.increments("id").primary();
        table
          .integer("kategori_id")
          .unsigned()
          .references("id")
          .inTable("kategori_kegiatan")
          .onDelete("CASCADE");
        table.string("judul_kegiatan").notNullable();
        table.text("deskripsi_kegiatan");
        table.json("lokasi_kegiatan");

        table.string("nama_lokasi");
        table.string("flyer_kegiatan");
        table.string("banner");
        table.datetime("waktu_mulai").notNullable();
        table.datetime("waktu_berakhir").notNullable();
        table.datetime("batas_pendaftaran");
        table.integer("kuota_peserta").unsigned().defaultTo(0);
        table.boolean("has_certificate").defaultTo(false);
        table
          .enu("status", [
            "draft",
            "published",
            "berlangsung",
            "selesai",
            "dibatalkan",
          ])
          .defaultTo("draft");
        table
          .integer("created_by")
          .unsigned()
          .references("id")
          .inTable("users");
        table.timestamps(true, true);

        table.index(["waktu_mulai", "status"]);
        table.index("judul_kegiatan");
      })

      .createTable("pendaftaran_kegiatan", function (table) {
        table.increments("id").primary();
        table
          .integer("user_id")
          .unsigned()
          .references("id")
          .inTable("users")
          .onDelete("CASCADE");
        table
          .integer("kegiatan_id")
          .unsigned()
          .references("id")
          .inTable("kegiatan")
          .onDelete("CASCADE");
        table
          .enu("status_pendaftaran", [
            "terdaftar",
            "hadir",
            "tidak_hadir",
            "waiting_list",
          ])
          .defaultTo("terdaftar");
        table.timestamps(true, true);

        table.unique(["user_id", "kegiatan_id"]);
      })

      .createTable("event_certificate_templates", function (table) {
        table.increments("id").primary();
        table
          .integer("event_id")
          .unsigned()
          .references("id")
          .inTable("kegiatan")
          .onDelete("CASCADE")
          .unique();
        table.string("template_url").notNullable();
        table.json("mapping_schema").notNullable();
        table.timestamps(true, true);
      })

      .createTable("daftar_hadir", function (table) {
        table.increments("id").primary();
        table
          .integer("pendaftaran_id")
          .unsigned()
          .references("id")
          .inTable("pendaftaran_kegiatan")
          .onDelete("CASCADE")
          .unique();
        table.datetime("waktu_absen").defaultTo(knex.fn.now());
        table.string("ip_address");
        table.string("user_agent");

        table.index("waktu_absen");
      })

      .createTable("user_progress_event", function (table) {
        table.increments("id").primary();
        table
          .integer("pendaftaran_id")
          .unsigned()
          .references("id")
          .inTable("pendaftaran_kegiatan")
          .onDelete("CASCADE")
          .unique();
        table.boolean("is_completed").defaultTo(false);
        table.string("certificate_url");
        table.json("certificate_data");
        table.string("certificate_id").unique(); // nomor sertifikat unik
        table.datetime("tanggal_diclaim").defaultTo(knex.fn.now());
        table.boolean("is_visible").defaultTo(true); // bisa disembunyikan
        table.timestamps(true, true);
      })

      // === LOG VERIFIKASI SERTIFIKAT ===
      .createTable("certificate_verification", function (table) {
        table.increments("id").primary();
        table
          .integer("certificate_id")
          .unsigned()
          .references("id")
          .inTable("user_progress_event")
          .onDelete("CASCADE");
        table.datetime("verification_time").defaultTo(knex.fn.now());
        table.string("verifier_ip");
        table.string("verifier_user_agent");
        table.index("verification_time");
      })

      // === TABEL KOMUNITAS BARU ===
      
      // Posts/Threads
      .createTable("community_posts", function (table) {
        table.increments("id").primary();
        table
          .integer("user_id")
          .unsigned()
          .references("id")
          .inTable("users")
          .onDelete("CASCADE");
        table.string("title").notNullable();
        table.text("content").notNullable();
        table
          .enu("post_type", ["thread", "question", "discussion"])
          .defaultTo("thread");
        table
          .enu("status", ["published", "draft", "archived", "deleted"])
          .defaultTo("published");
        table.integer("view_count").defaultTo(0);
        table.integer("like_count").defaultTo(0);
        table.integer("comment_count").defaultTo(0);
        table.timestamps(true, true);

        table.index(["user_id", "status"]);
        table.index(["created_at"]);
      })

      // Post Images
      .createTable("post_images", function (table) {
        table.increments("id").primary();
        table
          .integer("post_id")
          .unsigned()
          .references("id")
          .inTable("community_posts")
          .onDelete("CASCADE");
        table.string("image_url").notNullable();
        table.string("image_thumbnail_url");
        table.integer("image_order").defaultTo(0);
        table.timestamps(true, true);

        table.index(["post_id", "image_order"]);
      })

      // Post Likes
      .createTable("post_likes", function (table) {
        table.increments("id").primary();
        table
          .integer("post_id")
          .unsigned()
          .references("id")
          .inTable("community_posts")
          .onDelete("CASCADE");
        table
          .integer("user_id")
          .unsigned()
          .references("id")
          .inTable("users")
          .onDelete("CASCADE");
        table.timestamps(true, true);

        table.unique(["post_id", "user_id"]);
        table.index(["user_id"]);
      })

      // Comments (support sampai 3 level parent)
      .createTable("post_comments", function (table) {
        table.increments("id").primary();
        table
          .integer("post_id")
          .unsigned()
          .references("id")
          .inTable("community_posts")
          .onDelete("CASCADE");
        table
          .integer("user_id")
          .unsigned()
          .references("id")
          .inTable("users")
          .onDelete("CASCADE");
        
        // Parent comment system (max 3 levels)
        table.integer("parent_id").unsigned().nullable();
        table.foreign("parent_id").references("id").inTable("post_comments").onDelete("CASCADE");
        
        // Track comment depth (0 = top level, 1 = reply to top level, 2 = reply to reply, 3 = maximum depth)
        table.integer("depth").unsigned().defaultTo(0);
        
        table.text("content").notNullable();
        table.integer("like_count").defaultTo(0);
        table
          .enu("status", ["published", "deleted"])
          .defaultTo("published");
        table.timestamps(true, true);

        table.index(["post_id", "parent_id"]);
        table.index(["post_id", "depth"]);
        table.index(["user_id"]);
      })

      // Comment Images
      .createTable("comment_images", function (table) {
        table.increments("id").primary();
        table
          .integer("comment_id")
          .unsigned()
          .references("id")
          .inTable("post_comments")
          .onDelete("CASCADE");
        table.string("image_url").notNullable();
        table.string("image_thumbnail_url");
        table.timestamps(true, true);

        table.index(["comment_id"]);
      })

      // Comment Likes
      .createTable("comment_likes", function (table) {
        table.increments("id").primary();
        table
          .integer("comment_id")
          .unsigned()
          .references("id")
          .inTable("post_comments")
          .onDelete("CASCADE");
        table
          .integer("user_id")
          .unsigned()
          .references("id")
          .inTable("users")
          .onDelete("CASCADE");
        table.timestamps(true, true);

        table.unique(["comment_id", "user_id"]);
        table.index(["user_id"]);
      })
  );
}

export async function down(knex) {
  return knex.schema
    .dropTableIfExists("comment_likes")
    .dropTableIfExists("comment_images")
    .dropTableIfExists("post_comments")
    .dropTableIfExists("post_likes")
    .dropTableIfExists("post_images")
    .dropTableIfExists("community_posts")
    .dropTableIfExists("certificate_verification")
    .dropTableIfExists("user_progress_event")
    .dropTableIfExists("daftar_hadir")
    .dropTableIfExists("pendaftaran_kegiatan")
    .dropTableIfExists("event_certificate_templates")
    .dropTableIfExists("kegiatan")
    .dropTableIfExists("kategori_kegiatan")
    .dropTableIfExists("activity_logs")
    .dropTableIfExists("users");
}