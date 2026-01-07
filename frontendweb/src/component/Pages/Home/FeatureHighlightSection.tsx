/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { FaCalendarAlt, FaMapMarkerAlt, FaUsers, FaClock, FaArrowRight, FaRedo, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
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

// Loading Skeleton
const KegiatanSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4 md:gap-6">
    {[1, 2, 3, 4].map((item) => (
      <div key={item} className="animate-pulse bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-200 aspect-[4/3] w-full"></div>
        <div className="p-4 space-y-3">
          <div className="bg-gray-200 h-4 rounded w-3/4"></div>
          <div className="bg-gray-200 h-3 rounded w-full"></div>
          <div className="bg-gray-200 h-3 rounded w-2/3"></div>
        </div>
      </div>
    ))}
  </div>
);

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

// Kartu Kegiatan
const KegiatanCard = ({ kegiatan, onClick }: { kegiatan: Kegiatan; onClick: () => void }) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-2 hover:shadow-md hover:border-[#4B3483]/20 active:scale-95"
      onClick={onClick}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={kegiatan.flyer_kegiatan}
          alt={kegiatan.judul_kegiatan}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80';
          }}
        />
        <div className="absolute top-3 left-3">
          <span className="bg-[#4B3483] text-white px-2 py-1 rounded-md text-xs font-medium">
            {kegiatan.kategori.nama_kategori}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-3 line-clamp-2 leading-tight text-sm md:text-base">
          {kegiatan.judul_kegiatan}
        </h3>
        <div className="space-y-2 text-xs text-gray-600">
          <div className="flex items-center space-x-2">
            <FaCalendarAlt className="h-3 w-3 text-[#4B3483]" />
            <span>{formatDate(kegiatan.waktu_mulai)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FaClock className="h-3 w-3 text-[#4B3483]" />
            <span>{formatTime(kegiatan.waktu_mulai)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FaMapMarkerAlt className="h-3 w-3 text-[#4B3483]" />
            <span className="truncate">{kegiatan.nama_lokasi}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FaUsers className="h-3 w-3 text-[#4B3483]" />
            <span>{kegiatan.kuota_peserta} peserta</span>
          </div>
        </div>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <span className="text-xs font-medium text-[#4B3483]">Lihat Detail</span>
          <FaArrowRight className="h-3 w-3 text-[#4B3483]" />
        </div>
      </div>
    </div>
  );
};

// Slider versi mobile
const MobileKegiatanSlider = ({ kegiatan, onItemClick }: { kegiatan: Kegiatan[]; onItemClick: (id: number) => void }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const nextSlide = () => setCurrentIndex((i) => (i === kegiatan.length - 1 ? 0 : i + 1));
  const prevSlide = () => setCurrentIndex((i) => (i === 0 ? kegiatan.length - 1 : i - 1));

  useEffect(() => {
    const timer = setInterval(() => nextSlide(), 5000);
    return () => clearInterval(timer);
  }, [currentIndex]);

  if (kegiatan.length === 0) return null;

  return (
    <div className="sm:hidden relative">
      <button onClick={prevSlide} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2 z-10">
        <FaChevronLeft className="h-3 w-3" />
      </button>
      <button onClick={nextSlide} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2 z-10">
        <FaChevronRight className="h-3 w-3" />
      </button>
      <div className="overflow-hidden">
        <div className="flex transition-transform duration-300 ease-out" style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
          {kegiatan.map((item) => (
            <div key={item.id} className="flex-shrink-0 w-full px-2">
              <KegiatanCard kegiatan={item} onClick={() => onItemClick(item.id)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default function KegiatanSliderSection() {
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage] = useState(1);
  const itemsPerPage = 4;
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
      setKegiatan(data.data.filter((k) => k.status === "published"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  const paginatedKegiatan = kegiatan.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <section className="bg-white py-8 md:py-12">
      <div className="max-w-7xl fade-in mx-auto px-4 sm:px-6">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3">Jelajahi Kegiatan Menarik</h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-xl">
            Temukan berbagai seminar, workshop, dan acara seru lainnya yang sesuai dengan minat Anda.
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
            {/* Mobile */}
            <div className="animate-fade-in sm:hidden mb-6">
              <MobileKegiatanSlider kegiatan={kegiatan.slice(0, 6)} onItemClick={(id) => navigate(`/event/${id}`)} />
            </div>

            {/* Desktop */}
            <div className=" animate-fade-in hidden sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 mb-8">
              {paginatedKegiatan.map((item) => (
                <KegiatanCard key={item.id} kegiatan={item} onClick={() => navigate(`/event/${item.id}`)} />
              ))}
            </div>

            <div className="text-center">
              <button
                className="inline-flex items-center justify-center px-6 py-2.5 bg-white text-[#4B3483] border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-all duration-200 text-sm"
                onClick={() => navigate('/event')}
              >
                Lihat Semua Kegiatan
                <FaArrowRight className="h-3 w-3 ml-2" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
