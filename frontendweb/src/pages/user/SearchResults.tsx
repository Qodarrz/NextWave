// src/components/SearchFeature.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { FaSearch, FaTimes } from 'react-icons/fa';
import { useEventSearch } from '../../component/Layout/useEventSearch';

// Search Bar Component untuk Header
interface SearchBarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLoading(true);
      try {
        navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
        onClose();
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  if (!isOpen) return null;

  return (
    <div className="bg-gray-200 transition-all duration-300 max-h-20 py-4 opacity-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <form onSubmit={handleSearch} className="w-full relative">
          <div className="relative">
            <input
              type="text"
              placeholder="Cari event atau jadwal..."
              value={searchQuery}
              onChange={handleInputChange}
              className="w-full px-4 py-3 pl-12 pr-10 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent transition-all duration-200 bg-white"
              disabled={loading}
            />
            <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />

            {loading && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#4B3483]"></div>
              </div>
            )}

            {searchQuery && !loading && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
              >
                <FaTimes className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

// Search Results Page Component
export const SearchResultsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    searchResults,
    loading,
    error,
    pagination,
    searchEvents,
    clearSearch
  } = useEventSearch();

  const [searchQuery, setSearchQuery] = useState('');

  const getSearchQueryFromURL = () => {
    const urlParams = new URLSearchParams(location.search);
    return urlParams.get('q') || '';
  };

  useEffect(() => {
    const query = getSearchQueryFromURL();
    setSearchQuery(query);

    if (query) {
      searchEvents(query, 1);
    } else {
      clearSearch();
    }
  }, [location.search]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleLoadMore = () => {
    if (pagination.currentPage < pagination.totalPages) {
      searchEvents(searchQuery, pagination.currentPage + 1);
    }
  };

  const handleNewSearch = (query: string) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  if (loading && searchResults.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-sm p-4">
                  <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
            Hasil Pencarian
          </h1>

          {/* Search Box di Results Page */}
          <div className="max-w-2xl mb-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleNewSearch(searchQuery);
              }}
              className="relative"
            >
              <input
                type="text"
                placeholder="Cari event lainnya..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 pl-12 pr-4 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent bg-white"
              />
              <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <button
                type="submit"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-[#4B3483] text-white px-4 py-1 rounded-full hover:bg-[#3a2e66] transition-colors"
              >
                Cari
              </button>
            </form>
          </div>

          {searchQuery && (
            <p className="text-gray-600">
              Menampilkan hasil untuk: <span className="font-semibold">"{searchQuery}"</span>
              {pagination.totalItems > 0 && (
                <span className="ml-2 text-sm text-gray-500">
                  ({pagination.totalItems} event ditemukan)
                </span>
              )}
            </p>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* No Results */}
        {!loading && searchResults.length === 0 && searchQuery && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Event tidak ditemukan
            </h3>
            <p className="text-gray-600 mb-4">
              Coba gunakan kata kunci yang berbeda atau periksa ejaan Anda.
            </p>
          </div>
        )}

        {/* Results Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {searchResults.map((event) => (
            <div
              key={event.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Event Image */}
              {event.flyer_kegiatan && (
                <div className="h-48 overflow-hidden">
                  <img
                    src={event.flyer_kegiatan}
                    alt={event.judul_kegiatan}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}

              {/* Event Content */}
              <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-2">
                  <Link
                    to={`/event/${event.id}`}
                    className="hover:text-[#4B3483] transition-colors"
                  >
                    {event.judul_kegiatan}
                  </Link>
                </h3>

                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {event.deskripsi_kegiatan}
                </p>

                <div className="space-y-2 text-sm text-gray-500 mb-4">
                  <div className="flex items-start">
                    <span className="mr-2 mt-1">📅</span>
                    <span>{formatDate(event.waktu_mulai)}</span>
                  </div>
                  <div className="flex items-start">
                    <span className="mr-2 mt-1">📍</span>
                    <span>
                      {typeof event.lokasi_kegiatan === "object"
                        ? event.lokasi_kegiatan.alamat
                        : event.lokasi_kegiatan}
                    </span>

                  </div>
                  {event.kategori && (
                    <div className="flex items-center">
                      <span className="mr-2">🏷️</span>
                      {event.kategori.nama_kategori}
                    </div>
                  )}
                </div>

                <Link
                  to={`/event/${event.id}`}
                  className="w-full bg-[#4B3483] text-white px-4 py-2 rounded-lg hover:bg-[#3a2e66] transition-colors text-center block text-sm font-medium"
                >
                  Lihat Detail
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Load More Button */}
        {pagination.currentPage < pagination.totalPages && (
          <div className="text-center mt-8">
            <button
              onClick={handleLoadMore}
              disabled={loading}
              className="bg-gray-200 text-gray-700 px-6 py-3 rounded-full hover:bg-gray-300 transition-colors disabled:opacity-50 font-medium"
            >
              {loading ? 'Memuat...' : 'Muat Lebih Banyak'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResultsPage;