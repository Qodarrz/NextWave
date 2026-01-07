// component/Pages/JadwalEvent/types.ts

export interface Lokasi {
  alamat: string;
  latitude: number;
  longitude: number;
}

export interface Kategori {
  id: number;
  nama_kategori: string;
  slug: string;
  kategori_logo: string;
  createdAt: string;
  updatedAt: string;
}

export interface Kegiatan {
  id: number;
  kategori_id: number;
  judul_kegiatan: string;
  deskripsi_kegiatan: string;
  lokasi_kegiatan: Lokasi;
  nama_lokasi: string;
  flyer_kegiatan: string;
  waktu_mulai: string;
  waktu_berakhir: string;
  batas_pendaftaran: string;
  kuota_peserta: number;
  has_certificate: boolean;
  status: string;
  created_by: number;
  createdAt: string;
  updatedAt: string;
  kategori: Kategori;
}

export interface PendaftaranKegiatan {
  id: number;
  user_id: number;
  kegiatan_id: number;
  status_pendaftaran: string;
  createdAt: string;
  updatedAt: string;
  kegiatan: Kegiatan;
  kehadiran: null | unknown;
  progress: null | unknown;
}

export interface ApiResponse {
  data: PendaftaranKegiatan[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}
