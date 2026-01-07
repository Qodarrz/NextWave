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


export const sendResetPasswordEmail = async (toEmail, resetToken) => {
  const subject = "Reset Password Akun Anda";
  const frontendUrl = process.env.FRONTEND_URL || "http://frontendweb-ecru.vercel.app";
  // const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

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
          <h2 style="color: #2c3e50;">Reset Password</h2>
          <p style="font-size: 16px; color: #333; margin-bottom: 25px;">
            Anda menerima email ini karena Anda (atau seseorang) meminta reset password untuk akun Anda.
          </p>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #4B3483; margin: 25px 0;">
            <p style="margin: 0; font-size: 14px; color: #555;">
              <strong>Penting:</strong> Tautan reset password ini hanya berlaku selama 1 jam.
            </p>
          </div>
          
          <a href="${resetUrl}" style="display: inline-block; background-color: #4B3483; color: white; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; margin: 20px 0;">
            Reset Password Sekarang
          </a>
          
          <div style="margin: 25px 0; padding: 15px; background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 6px;">
            <p style="margin: 0; font-size: 13px; color: #856404;">
              <strong>Tips Keamanan:</strong> Jangan bagikan tautan ini kepada siapa pun. Jika Anda tidak meminta reset password, abaikan email ini.
            </p>
          </div>
          
          <p style="font-size: 14px; color: #7f8c8d; margin-top: 20px;">
            Atau salin dan tempel tautan berikut di browser Anda:
          </p>
          <p style="font-size: 12px; color: #3498db; word-break: break-all; background-color: #f8f9fa; padding: 10px; border-radius: 4px;">
            ${resetUrl}
          </p>
          
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          
          <p style="font-size: 13px; color: #999; margin-bottom: 10px;">
            Jika tombol di atas tidak bekerja, salin tautan di atas dan buka di browser web Anda.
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

    console.log(`📨 Email reset password berhasil dikirim ke ${toEmail}`);
    console.log(`🔗 Reset URL: ${resetUrl}`);
  } catch (error) {
    console.error("❌ Gagal mengirim email reset password:", error);
    throw error;
  }
};
