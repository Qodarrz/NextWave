# 🌊 NextWave

<div align="center">

**Platform Manajemen Event Modern dengan Sertifikat Otomatis**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)](https://reactjs.org/)
[![Flutter](https://img.shields.io/badge/Flutter-3.8-02569B?logo=flutter&logoColor=white)](https://flutter.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[Demo](#) • [Dokumentasi](#dokumentasi) • [Kontribusi](#kontribusi)

</div>

---

## 🚀 Tentang NextWave

**NextWave** adalah platform manajemen event all-in-one yang merevolusi cara Anda mengelola acara, dari pendaftaran hingga sertifikasi. Dengan fitur otomasi sertifikat berbasis AI dan sistem manajemen peserta yang komprehensif, NextWave memudahkan penyelenggara event untuk fokus pada hal yang penting.

### ✨ Fitur Utama

- 🎫 **Manajemen Event End-to-End** - Kelola event dari awal hingga akhir
- 🤖 **Sertifikat Otomatis dengan AI** - Generate sertifikat profesional secara otomatis menggunakan Google Generative AI
- 📱 **Multi-Platform** - Akses dari web dan mobile (Android/iOS)
- 📊 **Dashboard Analitik** - Visualisasi data event dengan grafik interaktif
- 🔐 **Autentikasi Google** - Login mudah dengan Google Sign-In
- 📧 **Email Automation** - Notifikasi otomatis via email
- 📄 **Export Data** - Export ke PDF, Excel, dan CSV
- 🗺️ **Peta Interaktif** - Visualisasi lokasi event dengan Leaflet Maps
- 📲 **QR Code Scanner** - Sistem absensi dengan QR Code
- 🎨 **UI/UX Modern** - Desain responsif dengan animasi yang smooth

---

## 🏗️ Arsitektur Proyek

Proyek ini terdiri dari tiga komponen utama:

```
NextWave/
├── 🖥️  backend/          # RESTful API Server (Node.js + Express)
├── 🌐  frontendweb/      # Web Application (React + Vite)
└── 📱  apk/              # Mobile Application (Flutter)
```

### 🖥️ Backend Stack

- **Framework**: Express.js
- **Database**: MySQL dengan Sequelize ORM
- **Authentication**: JWT + Google OAuth
- **AI Integration**: Google Generative AI
- **File Handling**: Multer, PDFKit, Canvas
- **Email Service**: Nodemailer
- **Data Export**: json2csv, xlsx

### 🌐 Frontend Web Stack

- **Framework**: React 18 + Vite
- **UI Components**: 
  - Material-UI (MUI)
  - Tailwind CSS
  - Framer Motion (Animations)
  - shadcn/ui
- **Visualisasi**: 
  - ApexCharts
  - React Leaflet (Maps)
  - JVectorMap
- **3D Graphics**: Three.js + React Three Fiber
- **State Management**: React Hooks
- **Routing**: React Router DOM v7

### 📱 Mobile App Stack

- **Framework**: Flutter 3.8
- **State Management**: Provider/Built-in
- **Autentikasi**: Google Sign-In
- **Storage**: Flutter Secure Storage + SharedPreferences
- **QR Scanner**: Mobile Scanner
- **UI**: Custom Concentric Transition

---

## 📋 Prasyarat

Pastikan Anda telah menginstal:

- ✅ [Node.js](https://nodejs.org/) v16+ (LTS recommended)
- ✅ [Flutter SDK](https://flutter.dev/docs/get-started/install) v3.8+
- ✅ [MySQL](https://www.mysql.com/) v8.0+
- ✅ [Git](https://git-scm.com/)
- ✅ Code Editor (VS Code recommended)

---

## 🎯 Quick Start

### 1️⃣ Clone Repository

```bash
git clone https://github.com/yourusername/NextWave.git
cd NextWave
```

### 2️⃣ Setup Backend

```bash
cd backend
npm install

# Setup environment variables
cp .env.example .env
# Edit .env dengan konfigurasi database dan API keys Anda

# Jalankan database migrations
npm run migrate

# Start development server
npm run dev
```

Backend akan berjalan di `http://localhost:3000`

### 3️⃣ Setup Frontend Web

```bash
cd ../frontendweb
npm install

# Setup environment variables
cp .env.example .env

# Start development server
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`

### 4️⃣ Setup Mobile App

```bash
cd ../apk
flutter pub get

# Setup environment variables
cp .env.example .env

# Run on connected device/emulator
flutter run
```

---

## 📖 Dokumentasi

### Backend API

Dokumentasi lengkap API tersedia di folder `backend/`:

- **[API Documentation](./backend/README.md)** - Endpoint dan contoh request/response
- **[Database Schema](./backend/docs/database.md)** - Struktur database
- **[Authentication Guide](./backend/docs/auth.md)** - Cara kerja autentikasi

### Frontend Web

- **[Component Guide](./frontendweb/README.md)** - Dokumentasi komponen
- **[Styling Guide](./frontendweb/docs/styling.md)** - Panduan styling
- **[Deployment](./frontendweb/docs/deployment.md)** - Panduan deployment

### Mobile App

- **[Setup Guide](./apk/README.md)** - Panduan instalasi detail
- **[Build Guide](./apk/docs/build.md)** - Cara build APK/IPA
- **[Features](./apk/docs/features.md)** - Dokumentasi fitur mobile

---

## 🔧 Konfigurasi Environment

### Backend (.env)

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=nextwave
DB_USER=root
DB_PASSWORD=

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Google AI
GEMINI_API_KEY=your_gemini_api_key

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Server
PORT=3000
NODE_ENV=development
```

### Frontend (.env)

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### Mobile (.env)

```env
API_BASE_URL=http://localhost:3000/api
GOOGLE_CLIENT_ID=your_google_client_id
```

---

## 🚀 Deployment

### Backend Deployment (Railway/Vercel/Heroku)

```bash
# Build production
npm run build

# Start production server
npm start
```

### Frontend Deployment (Vercel/Netlify)

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### Mobile App Release

```bash
# Build Android APK
flutter build apk --release

# Build Android App Bundle
flutter build appbundle --release

# Build iOS
flutter build ios --release
```

---

## 🎨 Screenshots

<div align="center">

### 🖥️ Web Dashboard
![Dashboard](./docs/screenshots/dashboard.png)

### 📱 Mobile App
<img src="./docs/screenshots/mobile-home.png" width="250"/> <img src="./docs/screenshots/mobile-events.png" width="250"/> <img src="./docs/screenshots/mobile-qr.png" width="250"/>

</div>

---

## 🤝 Kontribusi

Kontribusi sangat diterima! Silakan baca [CONTRIBUTING.md](CONTRIBUTING.md) untuk detail.

### Cara Kontribusi:

1. Fork repository ini
2. Buat branch fitur (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

---

## 🐛 Bug Reports & Feature Requests

Gunakan [GitHub Issues](https://github.com/yourusername/NextWave/issues) untuk melaporkan bug atau request fitur baru.

---

## 📝 License

Proyek ini dilisensikan di bawah MIT License - lihat file [LICENSE](LICENSE) untuk detail.

---

## 👥 Tim Pengembang

Dibuat dengan ❤️ oleh Tim NextWave

---

## 📞 Kontak

- 📧 Email: support@nextwave.com
- 🌐 Website: [nextwave.com](https://nextwave.com)
- 💬 Discord: [Join our community](https://discord.gg/nextwave)

---

<div align="center">

**⭐ Jangan lupa untuk memberikan star jika project ini membantu Anda! ⭐**

Made with 💙 for the community

</div>
