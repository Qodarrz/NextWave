  import { qrScanService } from "../service/index.js";

  // Di dalam controller

  async function scanQR(req, res) {
    try {
      const userId = req.user.id;
      const { qr_data } = req.body;
      const ip_address = req.ip || req.connection.remoteAddress;
      const user_agent = req.headers["user-agent"];

      const result = await qrScanService.processQRScan(
        userId,
        qr_data,
        ip_address,
        user_agent
      );

      return res.json({
        success: true,
        message:
          "Absensi berhasil dicatat" +
          (result.certificate ? " dan sertifikat telah dihasilkan" : ""),
        data: result,
      });
    } catch (error) {
      console.error("Error scanning QR:", error);
      return res.status(500).json({
        success: false,
        message: error.message || "Terjadi kesalahan server",
      });
    }
  }
  export default scanQR;
