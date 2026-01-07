# Ujikom Frontend Web

Ini adalah aplikasi Frontend Web untuk proyek Ujikom, dibangun dengan **React** menggunakan **Vite** sebagai build tool. Aplikasi ini menyediakan antarmuka pengguna yang responsif dan interaktif.

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript & JavaScript
- **Styling**: Tailwind CSS (v4), Styled Components
- **UI Components/Icons**: 
  - `@shadcn/ui` based components
  - `@mui/material` & `@mui/icons-material`
  - `lucide-react`, `react-icons`, `@heroicons/react`
- **State Management & Data Fetching**: `axios`, `react-router-dom`
- **Visualization & Maps**:
  - `apexcharts`, `react-apexcharts`
  - `leaflet`, `react-leaflet`
  - `@react-jvectormap`
  - `three`, `@react-three/fiber` (3D elements)
- **Utilities**: 
  - `framer-motion`, `gsap` (Animations)
  - `sweetalert2`, `react-toastify` (Notifications)
  - `jwt-decode` (Auth)

## Prasyarat

- Node.js (v18+ recommended)
- Backend yang sedang berjalan (untuk koneksi API full)

## Instalasi

1.  **Masuk ke direktori frontendweb**:
    ```bash
    cd frontendweb
    ```
2.  **Install dependencies**:
    ```bash
    npm install
    ```

## Konfigurasi

1.  Buat/periksa file `.env` (jika diperlukan oleh konfigurasi Vite Anda, biasanya dimulai dengan `VITE_`).
    Contoh jika ada file `.env`:
    ```env
    VITE_API_BASE_URL=http://localhost:3000
    ```

## Menjalankan Aplikasi

- **Development Mode**:
    ```bash
    npm run dev
    ```
    Aplikasi biasanya akan berjalan di `http://localhost:5173`.

- **Build untuk Production**:
    ```bash
    npm run build
    ```
    Hasil build akan berada di folder `dist`.

- **Preview Production Build**:
    ```bash
    npm run preview
    ```

## Struktur Folder Utama

- `src/`: Kode sumber aplikasi React.
- `public/`: Aset statis publik.
- `index.html`: Entry point HTML.
- `vite.config.ts`: Konfigurasi Vite.
