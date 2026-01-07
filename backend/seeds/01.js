// seeds/001_initial_data.js

import bcrypt from "bcrypt";

export async function seed(knex) {
  // Hapus semua data lama
  await knex("users").del();

  // Password default untuk semua user (terenkripsi)
  const defaultPassword = await bcrypt.hash("password123", 10);

  // Array user awal
  const users = [
    {
      nama_lengkap: "Panitia Event",
      email: "panitia1@example.com",
      no_handphone: "081234560002",
      password: defaultPassword,
      role: "panitia",
      alamat: "Jl. Panitia No. 2, Jakarta",
      pendidikan_terakhir: "SMA/SMK",
      status_akun: "aktif",
      last_activity: knex.fn.now(),
    },
  ];

  // Tambahkan 100 user dummy unik
  const pendidikanOptions = [
    "SD/MI",
    "SMP/MTS",
    "SMA/SMK",
    "Diploma/Sarjana",
    "Lainnya",
  ];

  for (let i = 1; i <= 100; i++) {
    users.push({
      nama_lengkap: `User Dummy ${i}`,
      email: `user${i}@example.com`,
      no_handphone: `08123456${String(i).padStart(4, "0")}`,
      password: defaultPassword,
      role: i % 2 === 0 ? "user" : "panitia",
      alamat: `Jl. Dummy No. ${i}, Jakarta`,
      pendidikan_terakhir: pendidikanOptions[i % pendidikanOptions.length],
      status_akun: "aktif",
      last_activity: knex.fn.now(),
    });
  }

  await knex("users").insert(users);

  console.log(`${users.length} users inserted successfully.`);
}
