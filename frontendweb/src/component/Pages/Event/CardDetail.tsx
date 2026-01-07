/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { FaCalendarAlt, FaMapMarkerAlt, FaUsers, FaClock, FaArrowRight, FaRedo } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

interface Kegiatan {
  id: number;
  kategori_id: number;
  judul_kegiatan: string;
  deskripsi_kegiatan: string;
  lokasi_kegiatan: {
    type: string;
    address?: string;
    link?: string;
    platform?: string;
    coordinates?: number[];
  };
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
  kategori: {
    id: number;
    nama_kategori: string;
    slug: string;
    kategori_logo: string;
    createdAt: string;
    updatedAt: string;
  };
  creator: {
    id: number;
    nama_lengkap: string;
  };
}

interface ApiResponse {
  data: Kegiatan[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

const KegiatanSkeleton = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 lg:gap-6">
    {[1, 2, 3, 4, 5, 6].map((item) => (
      <div key={item} className="animate-pulse bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-200 aspect-[4/5] w-full relative">
          <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
            <div className="bg-gray-300 h-3 md:h-4 rounded w-1/3 mb-2"></div>
            <div className="bg-gray-300 h-4 md:h-6 rounded w-full mb-2"></div>
            <div className="bg-gray-300 h-3 md:h-4 rounded w-2/3 mb-3"></div>
            <div className="flex justify-between">
              <div className="bg-gray-300 h-3 rounded w-1/4"></div>
              <div className="bg-gray-300 h-3 rounded w-1/4"></div>
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Error State
const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div className="text-center py-8">
    <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
      <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
        <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-gray-900 mb-2">Gagal Memuat Kegiatan</h3>
      <p className="text-gray-600 text-sm mb-4">{message}</p>
      <button
        onClick={onRetry}
        className="inline-flex items-center justify-center px-4 py-2 bg-[#4B3483] text-white rounded-lg font-medium hover:bg-[#3a2970] transition-colors duration-200 text-sm"
      >
        <FaRedo className="h-3 w-3 mr-2" />
        Coba Lagi
      </button>
    </div>
  </div>
);

// Empty State
const EmptyState = () => (
  <div className="text-center py-8">
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 max-w-md mx-auto">
      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-gray-900 mb-2">Belum Ada Kegiatan</h3>
      <p className="text-gray-600 text-sm">Silakan kembali lagi nanti untuk melihat kegiatan terbaru.</p>
    </div>
  </div>
);

// Kartu Kegiatan dengan rasio 4:5 (lebih pendek dari 9:16)
const KegiatanCard = ({ kegiatan, onClick }: { kegiatan: Kegiatan; onClick: () => void }) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getDayName = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { weekday: 'long' });
  };

  return (
    <div
      className="group bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-lg hover:border-[#4B3483]/30 active:scale-[0.98]"
      onClick={onClick}
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <img
          src={kegiatan.flyer_kegiatan}
          alt={kegiatan.judul_kegiatan}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=400&q=80';
          }}
        />
        
        {/* Gradient Overlay untuk bagian bawah */}
        <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>
        
        {/* Top Badges */}
        <div className="absolute top-2 md:top-3 left-2 md:left-3 right-2 md:right-3 flex justify-between items-start">
          <span className="bg-[#4B3483] text-white px-2 md:px-3 py-1 md:py-1.5 rounded-lg text-xs md:text-sm font-semibold backdrop-blur-sm bg-opacity-95">
            {kegiatan.kategori.nama_kategori}
          </span>
          {kegiatan.has_certificate && (
            <span className="bg-green-500 text-white px-2 md:px-3 py-1 md:py-1.5 rounded-lg text-xs md:text-sm font-semibold backdrop-blur-sm bg-opacity-95">
              + Sertifikat
            </span>
          )}
        </div>

        {/* Informasi mengambang dengan backdrop blur */}
        <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4">
          {/* Container informasi dengan backdrop blur */}
          <div className="bg-black/40 backdrop-blur-md rounded-2xl p-3 md:p-4 border border-white/10">
            {/* Judul Kegiatan */}
            <h3 className="font-bold text-white text-sm md:text-lg mb-2 md:mb-3 line-clamp-2 leading-tight">
              {kegiatan.judul_kegiatan}
            </h3>

            {/* Informasi Tanggal dan Waktu */}
            <div className="space-y-1 md:space-y-2 mb-2 md:mb-3">
              <div className="flex items-center space-x-2 text-white/90">
                <FaCalendarAlt className="h-3 w-3 md:h-4 md:w-4 text-white flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-xs md:text-sm font-medium">{getDayName(kegiatan.waktu_mulai)}</div>
                  <div className="text-xs">{formatDate(kegiatan.waktu_mulai)}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-white/90">
                <FaClock className="h-3 w-3 md:h-4 md:w-4 text-white flex-shrink-0" />
                <span className="text-xs md:text-sm">{formatTime(kegiatan.waktu_mulai)} WIB</span>
              </div>
            </div>

            {/* Informasi Lokasi */}
            <div className="flex items-center space-x-2 text-white/90 mb-2 md:mb-3">
              <FaMapMarkerAlt className="h-3 w-3 md:h-4 md:w-4 text-white flex-shrink-0" />
              <span className="text-xs md:text-sm truncate">{kegiatan.nama_lokasi}</span>
            </div>

            {/* Footer Info */}
            <div className="flex items-center justify-between pt-2 md:pt-3 border-t border-white/20">
              <div className="flex items-center space-x-2 text-white/90">
                <FaUsers className="h-3 w-3 text-white" />
                <span className="text-xs">{kegiatan.kuota_peserta} Peserta</span>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/70">Oleh</div>
                <div className="text-xs md:text-sm font-semibold text-white truncate max-w-[80px] md:max-w-[100px]">
                  {kegiatan.creator.nama_lengkap}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hover Effect Indicator */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 scale-75 group-hover:scale-100">
          <div className="bg-white/20 backdrop-blur-lg rounded-full p-3 md:p-4 border border-white/30">
            <FaArrowRight className="h-4 w-4 md:h-6 md:w-6 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default function KegiatanGridThree() {
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5656';

  useEffect(() => {
    fetchKegiatan();
  }, []);

  const fetchKegiatan = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/kegiatan`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Gagal memuat data kegiatan");
      const data: ApiResponse = await res.json();
      setKegiatan(data.data.filter((k) => k.status === "published").slice(0, 6)); // Ambil 6 item untuk 2 baris
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-gray-50 py-6 md:py-12">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
        <div className="text-center mb-6 md:mb-12">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 md:mb-3">
            Kegiatan Terbaru
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base lg:text-lg">
            Temukan berbagai seminar, workshop, dan acara seru lainnya dalam format flyer yang menarik
          </p>
        </div>

        {loading ? (
          <KegiatanSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchKegiatan} />
        ) : kegiatan.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {/* Grid konsisten 2 kolom di mobile, 3 kolom di tablet & desktop */}
            <div className="grid grid-cols-3 md:grid-cols-3 gap-3 md:gap-4 lg:gap-6">
              {kegiatan.map((item) => (
                <div 
                  key={item.id}
                  className="transform transition-transform duration-300 hover:scale-[1.02]"
                >
                  <KegiatanCard 
                    kegiatan={item} 
                    onClick={() => navigate(`/event/${item.id}`)} 
                  />
                </div>
              ))}
            </div>

            {/* View All Button */}
            <div className="text-center mt-6 md:mt-8">
              <button
                className="inline-flex items-center justify-center px-6 md:px-8 py-2 md:py-3 bg-[#4B3483] text-white rounded-xl font-semibold hover:bg-[#3a2970] transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5 text-sm md:text-base"
                onClick={() => navigate('/event')}
              >
                Lihat Semua Kegiatan
                <FaArrowRight className="h-3 w-3 md:h-4 md:w-4 ml-2" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}