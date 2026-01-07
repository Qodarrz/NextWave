import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import svgr from 'vite-plugin-svgr'; // tambahkan ini
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    svgr(), // dan ini
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
});



// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";
// import tailwindcss from "@tailwindcss/vite";
// import fs from "fs";
// import path from "path";

// export default defineConfig({
//   plugins: [
//     react(),
//     tailwindcss(),
//   ],
//   server: {
//     host: true, // biar bisa diakses lewat IP
//     port: 5173,
//     https: {
//       key: fs.readFileSync(path.resolve(__dirname, "../localhost+1-key.pem")),
//       cert: fs.readFileSync(path.resolve(__dirname, "../localhost+1.pem")),
//     },
//   },
// });

