/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function seed(knex) {
  // Deletes ALL existing entries
  await knex("kategori_kegiatan").del();

  // Insert data kategori
  await knex("kategori_kegiatan").insert([
    {
      nama_kategori: "Seminar & Workshop",
      slug: "seminar-workshop",
      kategori_logo: "/images/categories/seminar.png",  
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      nama_kategori: "Pelatihan & Training",
      slug: "pelatihan-training",
      kategori_logo: "/images/categories/training.png",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      nama_kategori: "Webinar Online",
      slug: "webinar-online",
      kategori_logo: "/images/categories/webinar.png",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      nama_kategori: "Kompetisi & Lomba",
      slug: "kompetisi-lomba",
      kategori_logo: "/images/categories/competition.png",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      nama_kategori: "Volunteering & Sosial",
      slug: "volunteering-sosial",
      kategori_logo: "/images/categories/volunteer.png",
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);
}
