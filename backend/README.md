# Ujikom Backend Service

Ini adalah layanan Backend untuk proyek Ujikom, dibangun menggunakan Node.js dan Express. Layanan ini menyediakan API RESTful untuk aplikasi Frontend Web dan Mobile.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL (menggunakan `mysql2`)
- **ORM/Query Builder**: Knex.js (dengan Objections.js atau raw Knex) & Sequelize (jika digunakan sebagian)
- **Authentication**: JWT (JSON Web Token), `bcryptjs`/`bcrypt` untuk hashing password.
- **Validation**: `express-validator`
- **File Upload**: `multer`, `@vercel/blob`
- **Other Utilities**:
  - `dotenv`: Manajemen environment variable
  - `cors`: Cross-Origin Resource Sharing
  - `nodemailer`: Pengiriman email
  - `pdfkit`, `xlsx`, `json2csv`: Generasi laporan/dokumen
  - `morgan`: HTTP request logger
  - `google-auth-library`, `@google/generative-ai`: Integrasi Google services/AI

## Prasyarat

- Node.js (v18+ recommended)
- MySQL Database

## Instalasi

1.  **Clone repositori** (jika belum).
2.  **Masuk ke direktori backend**:
    ```bash
    cd backend
    ```
3.  **Install dependencies**:
    ```bash
    npm install
    ```

## Konfigurasi

1.  Buat file `.env` berdasarkan contoh yang ada (misalnya `.env copy`):
    ```bash
    cp ".env copy" .env
    ```
2.  Sesuaikan variabel lingkungan di dalam `.env` dengan konfigurasi lokal Anda, terutama untuk koneksi database:
    ```env
    DB_HOST=127.0.0.1
    DB_USER=root
    DB_PASSWORD=
    DB_NAME=ujikom_db
    PORT=3000
    JWT_SECRET=rahasia_anda
    ```

## Database Setup

1.  **Buat Database**: Pastikan database dengan nama yang sesuai (misal: `ujikom_db`) sudah dibuat di MySQL Anda.
2.  **Migrasi Database** (Menggunakan Knex):
    ```bash
    npx knex migrate:latest
    ```
3.  **Seeding Data** (Opsional, untuk data awal):
    ```bash
    npx knex seed:run
    ```

## Menjalankan Aplikasi

- **Development Mode** (dengan Nodemon untuk auto-restart):
    ```bash
    npm run dev
    ```
- **Start Production**:
    ```bash
    node src/index.js
    ```

Server akan berjalan (secara default biasanya di port 3000 atau sesuai konfigurasi `.env`).

## Struktur Folder

- `src/`: Source code utama (controllers, models, routes, dll).
- `migrations/`: File migrasi database Knex.
- `seeds/`: File seed database Knex.
- `public/`: Aset statis (jika ada).
