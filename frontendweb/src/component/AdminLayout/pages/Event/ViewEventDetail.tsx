import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EventDetailHeader from "../../componen/EventPages/EventDetail/EventDetailHeader";
import EventDetailContent from "../../componen/EventPages/EventDetail/EventDetailContent";
import EventDetailSidebar from "../../componen/EventPages/EventDetail/EventDetailSidebar";
import EventParticipants from "../../componen/EventPages/EventDetail/EventParticipants";

export default function ViewEventDetail() {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showQRCode, setShowQRCode] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_API_URL}/kegiatan/${id}`, {
          headers: token ? {
            'Authorization': `Bearer ${token}`
          } : {}
        });

        if (!response.ok) {
          throw new Error(`Gagal mengambil data event: ${response.status}`);
        }

        const data = await response.json();

        if (!data.data) {
          throw new Error("Data event tidak ditemukan");
        }

        setEvent(data.data);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching event:", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEvent();
    } else {
      setError("ID event tidak valid");
      setLoading(false);
    }
  }, [id]);

  const handleBackClick = () => {
    navigate(-1);
  };

  const formatDate = (dateString: string | number | Date) => {
    if (!dateString) return "Tanggal tidak tersedia";

    try {
      const options: Intl.DateTimeFormatOptions = {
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

  // Generate QR Code URL based on event ID
  const generateQRCodeUrl = () => {
    if (!id) return '';
    // Hanya kirim ID event saja, bukan full URL
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(id)}`;
  };

  // Handle location object properly
  const getLocationText = (location: any) => {
    if (!location) return null;

    if (typeof location === 'string') {
      return location;
    }

    if (typeof location === 'object' && location.alamat) {
      return location.alamat;
    }

    return null;
  };

  // Get location name
  const getLocationName = (location: any) => {
    if (!location) return null;

    if (typeof location === 'object' && location.nama_lokasi) {
      return location.nama_lokasi;
    }

    return event?.nama_lokasi || null;
  };

  // Determine event status based on dates
  const getEventStatus = (event: any) => {
    if (!event.waktu_mulai || !event.waktu_berakhir) return 'unknown';

    const now = new Date();
    const startTime = new Date(event.waktu_mulai);
    const endTime = new Date(event.waktu_berakhir);

    if (startTime > now) return 'upcoming';
    if (endTime < now) return 'completed';
    return 'active';
  };

  const getStatusBadge = (event: any) => {
    const status = getEventStatus(event);

    switch (status) {
      case 'active':
        return { color: 'bg-purple-500', text: 'Sedang Berlangsung' };
      case 'upcoming':
        return { color: 'bg-purple-400', text: 'Akan Datang' };
      case 'completed':
        return { color: 'bg-purple-600', text: 'Selesai' };
      default:
        return { color: 'bg-gray-500', text: 'Tidak Diketahui' };
    }
  };

  // Calculate participant statistics
  const getParticipantStats = (event: any) => {
    if (!event) return { total: 0, attended: 0, pending: 0, available: 0 };

    const total = event.kuota_info?.terdaftar || 0;
    const attended = event.pendaftaran?.filter((p: any) => p.status_kehadiran === 'hadir').length || 0;
    const pending = event.pendaftaran?.filter((p: any) => p.status_kehadiran === 'pending').length || 0;
    const available = event.kuota_info?.tersedia || 0;

    return { total, attended, pending, available };
  };

  // Admin actions
  const handleEditEvent = () => {
    navigate(`/admin/edit-event/${id}`);
  };

  const handleViewParticipants = () => {
    navigate(`/admin/events/${id}/participants`);
  };

  const handleDownloadQRCode = () => {
    const qrCodeUrl = generateQRCodeUrl();
    const link = document.createElement('a');
    link.href = qrCodeUrl;
    link.download = `qrcode-event-${id}.png`;
    link.click();
  };

  // Fallback image handler
  const handleImageError = (e: any) => {
    const fallbackImage = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiByeD0iOCIgZmlsbD0iI0ZBRkNGMSIvPgo8cGF0aCBkPSJNNDAgNDZDMzMuMzcyOCA0NiAyOCA0MC42MjcyIDI4IDM0QzI4IDI3LjM3MjggMzMuMzcyOCAyMiA0MCAyMkM0Ni42MjcyIDIyIDUyIDI3LjM3MjggNTIgMzRDNTIgNDAuNjI3MiA0Ni42MjcyIDQ2IDQwIDQ2Wk00MCAyOEMzNC40NzcyIDI4IDMwIDMyLjQ3NzIgMzAgMzhDMzAgNDMuNTIyOCAzNC40NzcyIDQ4IDQwIDQ4QzQ1LjUyMjggNDggNTAgNDMuNTIyOCA1MCAzOEM1MCAzMi40NzcyIDQ1LjUyMjggMjggNDAgMjhaTTI0IDU0QzI0IDUwLjY4NjIgMjYuNjg2Ig==';
    e.target.src = fallbackImage;
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded dark:bg-gray-700 w-1/4 mb-6"></div>
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="lg:w-2/3">
                <div className="w-full h-64 bg-gray-200 rounded-lg dark:bg-gray-700"></div>
              </div>
              <div className="lg:w-1/3 space-y-4">
                <div className="h-8 bg-gray-200 rounded dark:bg-gray-700 w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-2/3"></div>
                <div className="h-10 bg-gray-200 rounded dark:bg-gray-700 w-1/3 mt-6"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-2xl border border-purple-200 bg-white p-5 dark:border-purple-800 dark:bg-white/[0.03] md:p-6">
            <div className="text-center text-purple-600 dark:text-purple-400">
              <p className="font-medium text-lg">Gagal memuat detail event</p>
              <p className="text-sm mt-2">{error}</p>
              <button
                onClick={handleBackClick}
                className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                Kembali
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // No event found
  if (!event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            <div className="text-center text-gray-500 dark:text-gray-400">
              <p className="font-medium text-lg">Event tidak ditemukan</p>
              <button
                onClick={handleBackClick}
                className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                Kembali ke Daftar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const statusBadge = getStatusBadge(event);
  const locationText = getLocationText(event.lokasi_kegiatan);
  const locationName = getLocationName(event.lokasi_kegiatan);
  const qrCodeUrl = generateQRCodeUrl();
  const participantStats = getParticipantStats(event);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-6xl mx-auto">
        <EventDetailHeader onBackClick={handleBackClick} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            <EventDetailContent
              event={event}
              statusBadge={statusBadge}
              locationName={locationName}
              locationText={locationText}
              participantStats={participantStats}
              onEditEvent={handleEditEvent}
              onViewParticipants={handleViewParticipants}
              onToggleQRCode={() => setShowQRCode(!showQRCode)}
              onImageError={handleImageError}
              formatDate={formatDate}
            />

            {/* Participants Section */}
            <EventParticipants
              event={event}
              formatDate={formatDate}
            />
          </div>

          {/* Sidebar - 1/3 width */}
          <div className="lg:col-span-1">
            <EventDetailSidebar
              showQRCode={showQRCode}
              qrCodeUrl={qrCodeUrl}
              event={event}
              participantStats={participantStats}
              onDownloadQRCode={handleDownloadQRCode}
              formatDate={formatDate}
            />
          </div>
        </div>
      </div>
    </div>
  );
}