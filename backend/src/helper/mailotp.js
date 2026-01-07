import nodemailer from "nodemailer";

const fromEmail = process.env.SMTP_EMAIL;
const password = process.env.SMTP_PASSWORD;
const smtpHost = process.env.SMTP_HOST;
const smtpPort = parseInt(process.env.SMTP_PORT);

// transporter global dengan pooling
const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpPort === 465,
  auth: {
    user: fromEmail,
    pass: password,
  },
  pool: true, // gunakan connection pool
  maxConnections: 5, // maksimal koneksi simultan
  maxMessages: 100, // maksimal email per koneksi
});

export const sendOtpEmail = async (toEmail, otpCode) => {
  const subject = "Kode Verifikasi (OTP) Akun Anda";

  const body = `
  <html>
  <head>
    <meta charset="UTF-8">
  </head>
  <body style="font-family: 'Segoe UI', Helvetica, Arial, sans-serif; background-color: #f7f7f7; padding: 0; margin: 0;">
    <table align="center" width="100%" style="max-width: 600px; margin: 30px auto; background-color: #ffffff; padding: 40px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
      <tr>
        <td align="center">
          <img src="https://os6aol2whdruaa6v.public.blob.vercel-storage.com/NeoWest%20%281%29.png" alt="Logo" style="max-width: 180px; margin-bottom: 30px;" />
          <h2 style="color: #2c3e50;">Kode OTP Verifikasi</h2>
          <p style="font-size: 16px; color: #333; margin-bottom: 20px;">
            Gunakan kode berikut untuk memverifikasi akun Anda:
          </p>
          <div style="font-size: 32px; font-weight: bold; color: black; letter-spacing: 8px; margin: 20px 0;">
            ${otpCode}
          </div>
          <p style="font-size: 14px; color: #7f8c8d;">
            Kode ini berlaku selama 10 menit.
          </p>
          <hr style="margin: 30px 0;">
          <p style="font-size: 13px; color: #999;">
            Jika Anda tidak merasa melakukan pendaftaran ini, abaikan saja email ini.
          </p>
        </td>
      </tr>
      <tr>
        <td align="center" style="padding-top: 20px; font-size: 12px; color: #aaa;">
          © 2025 NeoWest Corporation. Semua hak dilindungi.
          <br />
          Pertanyaan? Hubungi: <a href="mailto:neowestfnb@gmail.com" style="color: #3498db;">neowestfnb@gmail.com</a>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
  try {
    await transporter.sendMail({
      from: `"NeoWest Corporation" <${fromEmail}>`,
      to: toEmail,
      subject,
      html: body,
    });

    console.log(`📨 OTP berhasil dikirim ke ${toEmail}`);
  } catch (error) {
    console.error("❌ Gagal mengirim email OTP:", error);
    throw error;
  }
};
