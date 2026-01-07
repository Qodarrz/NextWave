// helper/mailer.js
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD
  }
});

export const sendRegistrationEmail = async (email, nama, judulKegiatan, waktuMulai, lokasi) => {
  const mailOptions = {
    from: process.env.SMTP_EMAIL,
    to: email,
    subject: `Konfirmasi Pendaftaran: ${judulKegiatan}`,
    html: `
      <h2>Pendaftaran Berhasil!</h2>
      <p>Halo <strong>${nama}</strong>,</p>
      <p>Selamat! Pendaftaran kamu untuk kegiatan <strong>${judulKegiatan}</strong> telah berhasil.</p>
      
      <p><strong>Detail Kegiatan:</strong></p>
      <ul>
        <li><strong>Waktu:</strong> ${new Date(waktuMulai).toLocaleString('id-ID')}</li>
        <li><strong>Lokasi:</strong> ${lokasi}</li>
      </ul>

      <p>Jangan lupa catat tanggalnya dan hadir tepat waktu ya 😊</p>
      
      <br>
      <p>Salam hangat,<br>Tim Penyelenggara</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Registration email sent to:', email);
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send registration email');
  }
};
