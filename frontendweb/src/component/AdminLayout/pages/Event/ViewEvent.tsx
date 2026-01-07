import { useState, useEffect } from "react";
import { Calendar, Activity, Award, Clock, MapPin, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Badge from "../../components/ui/badge/Badge";
import { useNavigate } from "react-router-dom";

export default function EventMetrics() {
  const [metrics, setMetrics] = useState({
    totalEvents: 0,
    eventsWithCertificate: 0,
    certificatePercentage: 0,
    allEvents: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  });
  const navigate = useNavigate();

  const fetchEvents = async (page = 1, limit = 9) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        setError("Token tidak ditemukan");
        return;
      }

      // Tambahkan show_all=true untuk mendapatkan semua event tanpa filter waktu
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/kegiatan?page=${page}&limit=${limit}&show_all=true`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      if (!response.ok) {
        throw new Error(`Gagal mengambil data: ${response.status}`);
      }
      
      const data = await response.json();

      // Validate response data
      if (!data.data || !Array.isArray(data.data)) {
        throw new Error("Format data tidak valid");
      }

      // Hitung metrics dari data yang ada
      const totalEvents = data.pagination?.totalItems || data.data.length;
      const eventsWithCertificate = data.data.filter(event => event.has_certificate).length;
      const certificatePercentage = totalEvents > 0
        ? Math.round((eventsWithCertificate / totalEvents) * 100)
        : 0;

      setMetrics({
        totalEvents,
        eventsWithCertificate,
        certificatePercentage,
        allEvents: data.data,
      });

      // Set pagination info
      if (data.pagination) {
        setPagination({
          currentPage: data.pagination.currentPage,
          totalPages: data.pagination.totalPages,
          totalItems: data.pagination.totalItems,
          itemsPerPage: data.pagination.itemsPerPage,
        });
      }
    } catch (err) {
      setError(err.message);
      console.error("Error fetching events:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(1, 9); // Load first page with 9 items per page (3x3 grid)
  }, []);

  const handleEventClick = (event) => {
    navigate(`/admin/view-event/events/${event.id}`, { state: { event } });
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchEvents(newPage, 9);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Tanggal tidak tersedia";
    
    try {
      const options = {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      };
      return new Date(dateString).toLocaleDateString('id-ID', options);
    } catch (error) {
      return "Format tanggal tidak valid";
    }
  };

  const getLocationText = (location) => {
    if (!location) return null;
    
    if (typeof location === 'string') {
      return location;
    }
    
    if (typeof location === 'object' && location.alamat) {
      return location.alamat;
    }
    
    return null;
  };

  // Fallback image for error handling
  const fallbackImage = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiByeD0iOCIgZmlsbD0iI0VGRUhGQyIvPgo8cGF0aCBkPSJNNDAgNDZDMzMuMzcyOCA0NiAyOCA0MC42MjcyIDI4IDM0QzI4IDI3LjM3MjggMzMuMzcyOCAyMiA0MCAyMkM0Ni42MjcyIDIyIDUyIDI3LjM3MjggNTIgMzRDNTIgNDAuNjI3MiA0Ni42MjcyIDQ2IDQwIDQ2Wk00MCAyOEMzNC40NzcyIDI4IDMwIDMyLjQ3NzIgMzAgMzhDMzAgNDMuNTIyOCAzNC40NzcyIDQ4IDQwIDQ4QzQ1LjUyMjggNDggNTAgNDMuNTIyOCA1MCAzOEM1MCAzMi40NzcyIDQ1LjUyMjggMjggNDAgMjhaTTI0IDU0QzI0IDUwLjY4NjIgMjYuNjg2MiA0OCAzMCA0OEg1MEM1My4zMTM4IDQ4IDU2IDUwLjY4NjIgNTYgNTRWNTZIMjRWNTRaTTI0IDU4SDU2VjU0LjAwMDFDNTYgNDkuNTgxMiA1Mi40MTg4IDQ2IDQ4IDQ2SDMyQzI3LjU4MTIgNDYgMjQgNDkuNTgxMiAyNCA1NFY1OFoiIGZpbGw9IiM5QTlBOUEiLz4KPC9zdmc+Cg==';

  const handleImageError = (e) => {
    e.target.src = fallbackImage;
  };

  // Render pagination controls
  const renderPagination = () => {
    if (pagination.totalPages <= 1) return null;

    return (
      <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Menampilkan {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1} -{' '}
          {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} dari{' '}
          {pagination.totalItems} kegiatan
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            disabled={pagination.currentPage === 1}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="size-4 mr-1" />
            Sebelumnya
          </button>
          
          <div className="flex items-center space-x-1">
            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
              let pageNum;
              if (pagination.totalPages <= 5) {
                pageNum = i + 1;
              } else if (pagination.currentPage <= 3) {
                pageNum = i + 1;
              } else if (pagination.currentPage >= pagination.totalPages - 2) {
                pageNum = pagination.totalPages - 4 + i;
              } else {
                pageNum = pagination.currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={`px-3 py-2 text-sm font-medium rounded-lg ${
                    pagination.currentPage === pageNum
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          
          <button
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            disabled={pagination.currentPage === pagination.totalPages}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Selanjutnya
            <ChevronRight className="size-4 ml-1" />
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen p-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          {/* Metric Cards Skeleton */}
          <div className="lg:col-span-1">
            <div className="grid grid-cols-1 gap-6">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] animate-pulse">
                  <div className="flex items-center justify-center w-14 h-14 bg-gray-200 rounded-xl dark:bg-gray-700"></div>
                  <div className="mt-6 space-y-3">
                    <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-1/2"></div>
                    <div className="h-8 bg-gray-200 rounded dark:bg-gray-700 w-3/4"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* All Events Skeleton */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] h-full">
              <div className="h-7 bg-gray-200 rounded dark:bg-gray-700 w-1/4 mb-8"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="w-full h-48 bg-gray-200 rounded-xl dark:bg-gray-700 mb-4"></div>
                    <div className="space-y-3">
                      <div className="h-5 bg-gray-200 rounded dark:bg-gray-700 w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-2/3"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 dark:border-red-800 dark:bg-red-900/20 max-w-md w-full text-center">
          <p className="font-medium text-red-600 dark:text-red-400 text-lg">Gagal memuat metrik</p>
          <p className="text-sm mt-2 text-red-500 dark:text-red-300">{error}</p>
          <button
            onClick={() => fetchEvents(1, 9)}
            className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Left Column - Metrics */}
        <div className="lg:col-span-1">
          <div className="grid grid-cols-1 gap-6">
            {/* Total Events Metric */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm hover:shadow-md transition-all duration-200 hover:border-purple-200 dark:hover:border-purple-800">
              <div className="flex items-center justify-center w-14 h-14 bg-purple-100 rounded-xl dark:bg-purple-900/20">
                <Calendar className="text-purple-600 size-7 dark:text-purple-400" />
              </div>

              <div className="flex items-end justify-between mt-6">
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                    Total Kegiatan
                  </span>
                  <h4 className="mt-2 font-bold text-gray-800 text-2xl dark:text-white/90">
                    {metrics.totalEvents}
                  </h4>
                </div>
                <Badge color="purple" size="lg">
                  Semua
                </Badge>
              </div>
            </div>

            {/* Events with Certificate Metric */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm hover:shadow-md transition-all duration-200 hover:border-purple-200 dark:hover:border-purple-800">
              <div className="flex items-center justify-center w-14 h-14 bg-purple-100 rounded-xl dark:bg-purple-900/20">
                <Award className="text-purple-600 size-7 dark:text-purple-400" />
              </div>

              <div className="flex items-end justify-between mt-6">
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                    Bersertifikat
                  </span>
                  <h4 className="mt-2 font-bold text-gray-800 text-2xl dark:text-white/90">
                    {metrics.certificatePercentage}%
                  </h4>
                </div>
                <Badge color="purple" size="lg">
                  {metrics.eventsWithCertificate} Event
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - All Events Grid */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm h-full">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white/90">
                  Semua Kegiatan
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Total {pagination.totalItems} kegiatan ditemukan - Ditampilkan semua tanpa filter
                </p>
              </div>
              {metrics.allEvents.length > 0 && (
                <div className="text-right">
                  <Badge color="purple" size="lg">
                    <Calendar className="size-4 mr-1" />
                    Halaman {pagination.currentPage} dari {pagination.totalPages}
                  </Badge>
                </div>
              )}
            </div>

            <div className="max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
              {metrics.allEvents.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {metrics.allEvents.map((event) => {
                      const locationText = getLocationText(event.lokasi_kegiatan);
                      
                      return (
                        <div
                          key={event.id}
                          className="group cursor-pointer transform hover:scale-[1.02] transition-all duration-200"
                          onClick={() => handleEventClick(event)}
                        >
                          <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800/50 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 h-full flex flex-col hover:border-purple-200 dark:hover:border-purple-700">
                            {/* Event Image */}
                            <div className="relative h-48 overflow-hidden">
                              <img
                                src={event.flyer_kegiatan || fallbackImage}
                                alt={event.judul_kegiatan || "Kegiatan"}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={handleImageError}
                              />
                              {/* Status Badge - Always Purple */}
                              <div className="absolute top-3 left-3">
                                <Badge color="purple" size="sm">
                                  <Calendar className="size-3 mr-1" />
                                  Event
                                </Badge>
                              </div>
                              {event.has_certificate && (
                                <div className="absolute top-3 right-3">
                                  <Badge color="purple" size="sm">
                                    <Award className="size-3 mr-1" />
                                    Sertifikat
                                  </Badge>
                                </div>
                              )}
                            </div>

                            {/* Event Content */}
                            <div className="p-5 flex-1 flex flex-col">
                              <h4 className="font-bold text-gray-800 dark:text-white/90 text-lg line-clamp-2 mb-3 leading-tight">
                                {event.judul_kegiatan || "Judul tidak tersedia"}
                              </h4>
                              
                              <div className="space-y-2 mb-4 flex-1">
                                <div className="flex items-start text-sm text-gray-600 dark:text-gray-300">
                                  <Calendar className="size-4 mr-2 mt-0.5 flex-shrink-0 text-purple-500" />
                                  <span className="line-clamp-2">{formatDate(event.waktu_mulai)}</span>
                                </div>
                                
                                {locationText && (
                                  <div className="flex items-start text-sm text-gray-600 dark:text-gray-300">
                                    <MapPin className="size-4 mr-2 mt-0.5 flex-shrink-0 text-purple-500" />
                                    <span className="line-clamp-2">{locationText}</span>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  Klik untuk detail
                                </span>
                                <ArrowRight className="size-4 text-gray-400 group-hover:text-purple-500 group-hover:translate-x-1 transition-all duration-200" />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Pagination Controls */}
                  {renderPagination()}
                </>
              ) : (
                <div className="text-center py-16 text-gray-500 dark:text-gray-400">
                  <Calendar className="size-20 mx-auto mb-4 opacity-50 text-purple-400" />
                  <p className="font-medium text-xl mb-2">Tidak ada kegiatan</p>
                  <p className="text-sm">Belum ada kegiatan yang tersedia saat ini</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}