// helper/tokenHelper.js
export const generateRegistrationToken = () => {
  // Generate 10 digit random number
  return Math.floor(1000000000 + Math.random() * 9000000000).toString();
};

// helper/mailer.js
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  // Konfigurasi email transporter
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const sendRegistrationEmail = async (email, nama, judulKegiatan, token, waktuMulai, lokasi) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `Konfirmasi Pendaftaran: ${judulKegiatan}`,
    html: `
      <h2>Terima kasih telah mendaftar!</h2>
      <p>Halo ${nama},</p>
      <p>Pendaftaran Anda untuk kegiatan <strong>${judulKegiatan}</strong> telah berhasil.</p>
      <p><strong>Detail Kegiatan:</strong></p>
      <ul>
        <li>Waktu: ${new Date(waktuMulai).toLocaleString('id-ID')}</li>
        <li>Lokasi: ${lokasi}</li>
      </ul>
      <p><strong>Token Kehadiran:</strong> ${token}</p>
      <p>Simpan token ini untuk mengisi daftar hadir pada hari pelaksanaan kegiatan.</p>
      <p>Token akan kedaluwarsa 24 jam setelah kegiatan berakhir.</p>
      <br>
      <p>Salam hormat,<br>Tim Penyelenggara</p>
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