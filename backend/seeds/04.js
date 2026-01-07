// seeders/seed_kegiatan.js

/**
 * @param {import('knex').Knex} knex
 */
export async function seed(knex) {
  // Hapus data existing
  await knex('kegiatan').del();

  // Data kegiatan
  const kegiatan = [
    {
      kategori_id: 3,
      judul_kegiatan: 'Workshop Digital Marketing 2026',
      deskripsi_kegiatan: 'Pelatihan lengkap strategi pemasaran digital untuk UMKM',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.2088,
        longitude: 106.8456,
        alamat: 'Jl. Sudirman No. 123, Jakarta'
      }),
      nama_lokasi: 'Gedung Serba Guna Sudirman',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-02-15 09:00:00'),
      waktu_berakhir: new Date('2026-02-15 17:00:00'),
      batas_pendaftaran: new Date('2026-02-10 23:59:00'),
      kuota_peserta: 50,
      has_certificate: false,
      status: 'published',
      created_by: 1
    },
    {
      kategori_id: 1,
      judul_kegiatan: 'Seminar Kewirausahaan Nasional',
      deskripsi_kegiatan: 'Membangun mindset entrepreneur di era digital',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.9147,
        longitude: 107.6098,
        alamat: 'Jl. Merdeka No. 45, Bandung'
      }),
      nama_lokasi: 'Convention Hall Bandung',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-01 08:30:00'),
      waktu_berakhir: new Date('2026-03-01 16:00:00'),
      batas_pendaftaran: new Date('2026-02-25 23:59:00'),
      kuota_peserta: 100,
      has_certificate: false,
      status: 'published',
      created_by: 1
    },
    {
      kategori_id: 4,
      judul_kegiatan: 'Pelatihan Public Speaking',
      deskripsi_kegiatan: 'Meningkatkan kemampuan berbicara di depan umum',
      lokasi_kegiatan: JSON.stringify({
        latitude: -7.2504,
        longitude: 112.7688,
        alamat: 'Jl. Tunjungan No. 78, Surabaya'
      }),
      nama_lokasi: 'Aula Utama Surabaya',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1551836026-d5c2e314c6d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-02-20 10:00:00'),
      waktu_berakhir: new Date('2026-02-20 15:00:00'),
      batas_pendaftaran: new Date('2026-02-15 23:59:00'),
      kuota_peserta: 30,
      has_certificate: false,
      status: 'draft',
      created_by: 2
    },
    {
      kategori_id: 2,
      judul_kegiatan: 'Web Development Bootcamp',
      deskripsi_kegiatan: 'Intensive training untuk menjadi fullstack developer',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.5971,
        longitude: 106.8060,
        alamat: 'Jl. BSD Green Office Park, Tangerang'
      }),
      nama_lokasi: 'Tech Hub BSD',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1547658719-da2b51169166?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-10 09:00:00'),
      waktu_berakhir: new Date('2026-03-15 17:00:00'),
      batas_pendaftaran: new Date('2026-03-05 23:59:00'),
      kuota_peserta: 25,
      has_certificate: false,
      status: 'published',
      created_by: 1
    },
    {
      kategori_id: 5,
      judul_kegiatan: 'Networking Event Tech Industry',
      deskripsi_kegiatan: 'Bertemu dengan profesional di industri teknologi',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.2297,
        longitude: 106.8227,
        alamat: 'Jl. MH Thamrin No. 1, Jakarta'
      }),
      nama_lokasi: 'Hotel Grand Indonesia',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1511578314322-379afb476865?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-02-25 18:00:00'),
      waktu_berakhir: new Date('2026-02-25 21:00:00'),
      batas_pendaftaran: new Date('2026-02-20 23:59:00'),
      kuota_peserta: 80,
      has_certificate: false,
      status: 'published',
      created_by: 2
    },
    {
      kategori_id: 1,
      judul_kegiatan: 'Financial Planning Workshop',
      deskripsi_kegiatan: 'Merencanakan keuangan untuk masa depan yang lebih baik',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.2088,
        longitude: 106.8456,
        alamat: 'Jl. Gatot Subroto No. 27, Jakarta'
      }),
      nama_lokasi: 'Financial Center Jakarta',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-05 13:00:00'),
      waktu_berakhir: new Date('2026-03-05 17:00:00'),
      batas_pendaftaran: new Date('2026-02-28 23:59:00'),
      kuota_peserta: 40,
      has_certificate: false,
      status: 'published',
      created_by: 2
    },
    {
      kategori_id: 3,
      judul_kegiatan: 'Social Media Strategy Training',
      deskripsi_kegiatan: 'Optimalkan penggunaan media sosial untuk bisnis',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.9147,
        longitude: 107.6098,
        alamat: 'Jl. Dago No. 89, Bandung'
      }),
      nama_lokasi: 'Creative Space Bandung',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1611605698335-8b1569810432?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-02-18 09:30:00'),
      waktu_berakhir: new Date('2026-02-18 16:30:00'),
      batas_pendaftaran: new Date('2026-02-12 23:59:00'),
      kuota_peserta: 35,
      has_certificate: false,
      status: 'berlangsung',
      created_by: 1
    },
    {
      kategori_id: 4,
      judul_kegiatan: 'Leadership Development Program',
      deskripsi_kegiatan: 'Mengembangkan kemampuan kepemimpinan dalam organisasi',
      lokasi_kegiatan: JSON.stringify({
        latitude: -7.2504,
        longitude: 112.7688,
        alamat: 'Jl. Raya Darmo No. 56, Surabaya'
      }),
      nama_lokasi: 'Leadership Center Surabaya',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-08 08:00:00'),
      waktu_berakhir: new Date('2026-03-09 17:00:00'),
      batas_pendaftaran: new Date('2026-03-01 23:59:00'),
      kuota_peserta: 20,
      has_certificate: false,
      status: 'published',
      created_by: 2
    },
    {
      kategori_id: 2,
      judul_kegiatan: 'Data Science Fundamentals',
      deskripsi_kegiatan: 'Pengenalan dasar-dasar data science dan machine learning',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.5971,
        longitude: 106.8060,
        alamat: 'Jl. Scientia Boulevard, Tangerang'
      }),
      nama_lokasi: 'University Hall BSD',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-02-22 10:00:00'),
      waktu_berakhir: new Date('2026-02-24 16:00:00'),
      batas_pendaftaran: new Date('2026-02-18 23:59:00'),
      kuota_peserta: 45,
      has_certificate: false,
      status: 'published',
      created_by: 1
    },
    {
      kategori_id: 5,
      judul_kegiatan: 'Startup Pitch Competition',
      deskripsi_kegiatan: 'Kompetisi pitch ide startup untuk founder muda',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.2297,
        longitude: 106.8227,
        alamat: 'Jl. Kuningan No. 12, Jakarta'
      }),
      nama_lokasi: 'Startup Hub Jakarta',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1547658719-da2b51169166?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-12 09:00:00'),
      waktu_berakhir: new Date('2026-03-12 18:00:00'),
      batas_pendaftaran: new Date('2026-03-05 23:59:00'),
      kuota_peserta: 15,
      has_certificate: false,
      status: 'published',
      created_by: 2
    },
    {
      kategori_id: 1,
      judul_kegiatan: 'Business Model Canvas Workshop',
      deskripsi_kegiatan: 'Membuat dan mengembangkan model bisnis yang efektif',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.9147,
        longitude: 107.6098,
        alamat: 'Jl. Cihampelas No. 34, Bandung'
      }),
      nama_lokasi: 'Business Center Bandung',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-02-28 13:00:00'),
      waktu_berakhir: new Date('2026-02-28 17:00:00'),
      batas_pendaftaran: new Date('2026-02-22 23:59:00'),
      kuota_peserta: 25,
      has_certificate: false,
      status: 'draft',
      created_by: 1
    },
    {
      kategori_id: 3,
      judul_kegiatan: 'Content Creation Masterclass',
      deskripsi_kegiatan: 'Belajar membuat konten yang engaging dan viral',
      lokasi_kegiatan: JSON.stringify({
        latitude: -7.2504,
        longitude: 112.7688,
        alamat: 'Jl. Pemuda No. 67, Surabaya'
      }),
      nama_lokasi: 'Content Studio Surabaya',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1611605698335-8b1569810432?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-03 09:00:00'),
      waktu_berakhir: new Date('2026-03-03 16:00:00'),
      batas_pendaftaran: new Date('2026-02-26 23:59:00'),
      kuota_peserta: 30,
      has_certificate: false,
      status: 'published',
      created_by: 2
    },
    {
      kategori_id: 4,
      judul_kegiatan: 'Team Building Outdoor',
      deskripsi_kegiatan: 'Aktivitas outdoor untuk membangun kerjasama tim',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.5971,
        longitude: 106.8060,
        alamat: 'Alam Sutera, Tangerang'
      }),
      nama_lokasi: 'Outdoor Adventure Park',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1551836026-d5c2e314c6d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-16 07:00:00'),
      waktu_berakhir: new Date('2026-03-16 17:00:00'),
      batas_pendaftaran: new Date('2026-03-10 23:59:00'),
      kuota_peserta: 50,
      has_certificate: false,
      status: 'published',
      created_by: 1
    },
    {
      kategori_id: 2,
      judul_kegiatan: 'Mobile App Development',
      deskripsi_kegiatan: 'Membangun aplikasi mobile cross-platform',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.2088,
        longitude: 106.8456,
        alamat: 'Jl. Prof. Dr. Satrio No. 18, Jakarta'
      }),
      nama_lokasi: 'Tech Campus Jakarta',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1547658719-da2b51169166?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-20 10:00:00'),
      waktu_berakhir: new Date('2026-03-22 17:00:00'),
      batas_pendaftaran: new Date('2026-03-15 23:59:00'),
      kuota_peserta: 20,
      has_certificate: false,
      status: 'published',
      created_by: 2
    },
    {
      kategori_id: 5,
      judul_kegiatan: 'Industry 4.0 Conference',
      deskripsi_kegiatan: 'Konferensi tentang transformasi digital dan industri 4.0',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.9147,
        longitude: 107.6098,
        alamat: 'Jl. Lembong No. 23, Bandung'
      }),
      nama_lokasi: 'Conference Center Bandung',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1511578314322-379afb476865?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-04-05 08:00:00'),
      waktu_berakhir: new Date('2026-04-06 18:00:00'),
      batas_pendaftaran: new Date('2026-03-30 23:59:00'),
      kuota_peserta: 200,
      has_certificate: false,
      status: 'published',
      created_by: 1
    },
    {
      kategori_id: 1,
      judul_kegiatan: 'Investment Seminar for Beginners',
      deskripsi_kegiatan: 'Memahami dasar-dasar investasi untuk pemula',
      lokasi_kegiatan: JSON.stringify({
        latitude: -7.2504,
        longitude: 112.7688,
        alamat: 'Jl. Raya Kertajaya No. 45, Surabaya'
      }),
      nama_lokasi: 'Financial Plaza Surabaya',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-02-29 14:00:00'),
      waktu_berakhir: new Date('2026-02-29 17:00:00'),
      batas_pendaftaran: new Date('2026-02-25 23:59:00'),
      kuota_peserta: 60,
      has_certificate: false,
      status: 'published',
      created_by: 1
    },
    {
      kategori_id: 3,
      judul_kegiatan: 'Branding Strategy Workshop',
      deskripsi_kegiatan: 'Membangun strategi branding yang kuat untuk produk',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.5971,
        longitude: 106.8060,
        alamat: 'Jl. Boulevard Gading Serpong, Tangerang'
      }),
      nama_lokasi: 'Branding Studio Tangerang',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-07 09:30:00'),
      waktu_berakhir: new Date('2026-03-07 16:30:00'),
      batas_pendaftaran: new Date('2026-03-01 23:59:00'),
      kuota_peserta: 25,
      has_certificate: false,
      status: 'published',
      created_by: 1
    },
    {
      kategori_id: 4,
      judul_kegiatan: 'Effective Communication Training',
      deskripsi_kegiatan: 'Meningkatkan kemampuan komunikasi dalam pekerjaan',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.2088,
        longitude: 106.8456,
        alamat: 'Jl. Rasuna Said No. 89, Jakarta'
      }),
      nama_lokasi: 'Communication Center Jakarta',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1551836026-d5c2e314c6d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-14 10:00:00'),
      waktu_berakhir: new Date('2026-03-14 15:00:00'),
      batas_pendaftaran: new Date('2026-03-08 23:59:00'),
      kuota_peserta: 35,
      has_certificate: false,
      status: 'published',
      created_by: 2
    },
    {
      kategori_id: 2,
      judul_kegiatan: 'Cybersecurity Awareness',
      deskripsi_kegiatan: 'Memahami pentingnya keamanan siber di era digital',
      lokasi_kegiatan: JSON.stringify({
        latitude: -6.9147,
        longitude: 107.6098,
        alamat: 'Jl. Buah Batu No. 123, Bandung'
      }),
      nama_lokasi: 'Cyber Security Lab Bandung',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1547658719-da2b51169166?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-03-25 13:00:00'),
      waktu_berakhir: new Date('2026-03-25 17:00:00'),
      batas_pendaftaran: new Date('2026-03-20 23:59:00'),
      kuota_peserta: 40,
      has_certificate: false,
      status: 'published',
      created_by: 1
    },
    {
      kategori_id: 5,
      judul_kegiatan: 'Innovation Summit 2026',
      deskripsi_kegiatan: 'Pertemuan tahunan para inovator dan kreator',
      lokasi_kegiatan: JSON.stringify({
        latitude: -7.2504,
        longitude: 112.7688,
        alamat: 'Jl. A Yani No. 288, Surabaya'
      }),
      nama_lokasi: 'Innovation Center Surabaya',
      flyer_kegiatan: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      banner: 'https://images.unsplash.com/photo-1511578314322-379afb476865?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      waktu_mulai: new Date('2026-04-12 09:00:00'),
      waktu_berakhir: new Date('2026-04-13 18:00:00'),
      batas_pendaftaran: new Date('2026-04-05 23:59:00'),
      kuota_peserta: 150,
      has_certificate: false,
      status: 'published',
      created_by: 1
    }
  ];

  // Insert data
  await knex('kegiatan').insert(kegiatan);
}