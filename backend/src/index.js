import './config/env.js';
import express from "express";
import cors from "cors";
import morgan from "morgan";
import './config/db.js';
import authRoutes from "./routes/authRoutes.js";
import kategoriRoutes from "./routes/kategori_kegiatanRoutes.js";
import kegiatanRoutes from "./routes/kegiatanRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import daftarRoutes from "./routes/pendaftaran_kategoriRoutes.js";
import absenRoutes from "./routes/absenRoutes.js";
import chatbot from "./routes/ChatBot.js";
import dashboard from "./routes/dashboardRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import claimCertificate from "./routes/certificateRoutes.js";
import export_csvRoutes from "./routes/export_csvRoutes.js";

const app = express();

// app.use(cors({
//   origin: ["http://localhost:5173", "http://192.168.1.x:5173", "http://0.0.0.0:5173", "http://192.168.1.9:5173", "http://192.168.1.4:5173", "https://frontendweb-ecru.vercel.app", "https://www.neowest.siqodar.my.id"], // frontend kamu
//   credentials: true
// }));

app.use(cors({
  origin: true,      // auto-allow origin kalau ada
  credentials: true
}));



// app.use(cors({
//   credentials: true
// }));


app.use(express.json());
app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true }));
// app.use(multer().array());

app.use("/api/auth", authRoutes);
app.use("/api/komunitas", communityRoutes);
app.use("/api/kategori", kategoriRoutes);
app.use("/api/kegiatan", kegiatanRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/pendaftaran", daftarRoutes);
app.use("/api/absen", absenRoutes);
app.use("/api/bot", chatbot);
app.use("/api/dashboard", dashboard);
app.use("/api/claim", claimCertificate);
app.use("/api/export", export_csvRoutes);

app.get("/", (req, res) => {
  res.send("Service is on");
});


app.use((req, res, next) => {
  const error = new Error("Not found");
  error.status = 404;
  next(error);
});

app.use((error, req, res, next) => {
  res.status(error.status || 500);
  res.json({
    error: {
      message: error.message,
    },
  });
}); 

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));

export default app; 


