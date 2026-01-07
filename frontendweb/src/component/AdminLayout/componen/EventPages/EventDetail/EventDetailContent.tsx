import { Calendar, Clock, MapPin, Users, Award, Edit, QrCode, Share2 } from "lucide-react";
import Badge from "../../../components/ui/badge/Badge";

interface EventDetailContentProps {
    event: any;
    statusBadge: { color: string; text: string };
    locationName: string | null;
    locationText: string | null;
    participantStats: any;
    onEditEvent: () => void;
    onViewParticipants: () => void;
    onToggleQRCode: () => void;
    onImageError: (e: any) => void;
    formatDate: (dateString: string) => string;
}

// Helper untuk ambil lat & lng dari string "LatLng(lat, lng)"
function parseLatLng(input: any) {
    // Jika null atau undefined
    if (!input) return { lat: null, lng: null };

    // Format baru: object { latitude: number, longitude: number }
    if (typeof input === "object") {
        const lat = input.latitude ?? input.lat ?? null;
        const lng = input.longitude ?? input.lng ?? null;
        return { lat, lng };
    }

    // Format lama: string "LatLng(lat, lng)"
    if (typeof input === "string") {
        const match = input.match(/LatLng\(([-\d.]+),\s*([-\d.]+)\)/);
        if (match) {
            return {
                lat: parseFloat(match[1]),
                lng: parseFloat(match[2])
            };
        }
    }

    // Jika format tidak cocok
    return { lat: null, lng: null };
}


// Di komponen



export default function EventDetailContent({
    event,
    statusBadge,
    locationName,
    locationText,
    participantStats,
    onEditEvent,
    onViewParticipants,
    onToggleQRCode,
    onImageError,
    formatDate
}: EventDetailContentProps) {
    const fallbackImage = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiByeD0iOCIgZmlsbD0iI0VGRUhGQyIvPgo8cGF0aCBkPSJNNDAgNDZDMzMuMzcyOCA0NiAyOCA0MC42MjcyIDI4IDM0QzI4IDI3LjM3MjggMzMuMzcyOCAyMiA0MCAyMkM0Ni42MjcyIDIyIDUyIDI3LjM3MjggNTIgMzRDNTIgNDAuNjI3MiA0Ni42MjcyIDQ2IDQwIDQ2Wk00MCAyOEMzNC40NzcyIDI4IDMwIDMyLjQ3NzIgMzAgMzhDMzAgNDMuNTIyOCAzNC40NzcyIDQ4IDQwIDQ4QzQ1LjUyMjggNDggNTAgNDMuNTIyOCA1MCAzOEM1MCAzMi40NzcyIDQ1LjUyMjggMjggNDAgMjhaTTI0IDU0QzI0IDUwLjY4NjIgMjYuNjg2MiA0OCAzMCA0OEg1MEM1My4zMTM4IDQ4IDU2IDUwLjY4NjIgNTYgNTRWNTZIMjRWNTRaTTI0IDU4SDU2VjU0QzU2IDQ5LjU4MTIgNTIuNDE4OCA0NiA0OCA0NkgzMkMyNy41ODEyIDQ2IDI0IDQ5LjU4MTIgMjQgNTRWNThaIiBmaWxsPSIjOUE5QTlBIi8+Cjwvc3ZnPgo=';
    const { lat, lng } = parseLatLng(event.lokasi_kegiatan);
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
            <div className="flex flex-col md:flex-row gap-6">
                {/* Event Image */}
                <div className="md:w-2/5">
                    <div className="relative group">
                        <img
                            src={event.flyer_kegiatan || fallbackImage}
                            alt={event.judul_kegiatan || "Event Image"}
                            className="w-full h-64 md:h-80 rounded-xl object-cover shadow-md group-hover:shadow-lg transition-shadow"
                            onError={onImageError}
                        />
                        <div className="absolute inset-0 bg-opacity-0 group-hover:bg-opacity-10 transition-all rounded-xl" />
                    </div>
                </div>

                {/* Event Details */}
                <div className="md:w-3/5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 gap-4">
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white/90 leading-tight">
                            {event.judul_kegiatan || "Judul tidak tersedia"}
                        </h2>
                        <div className="flex items-center flex-wrap gap-2">
                            <Badge color={statusBadge.color} size="lg">
                                {statusBadge.text}
                            </Badge>
                            {event.has_certificate && (
                                <Badge color="purple" size="lg">
                                    <Award className="size-4 mr-1" />
                                    Sertifikat
                                </Badge>
                            )}
                            <Badge color={event.status === 'published' ? 'success' : 'warning'} size="lg">
                                {event.status === 'published' ? 'Published' : 'Draft'}
                            </Badge>
                        </div>
                    </div>

                    {/* Category and Creator Info */}
                    <div className="flex items-center gap-4 mb-4 text-sm text-gray-600 dark:text-gray-300">
                        {event.kategori && (
                            <div className="flex items-center">
                                <span className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2 py-1 rounded-md font-medium">
                                    {event.kategori.nama_kategori}
                                </span>
                            </div>
                        )}
                        {event.creator && (
                            <div>
                                <span className="text-gray-500 dark:text-gray-400">Oleh:</span>{' '}
                                <span className="font-medium">{event.creator.nama_lengkap}</span>
                            </div>
                        )}
                    </div>

                    {/* Event Info Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="flex items-start text-gray-600 dark:text-gray-300 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                            <Calendar className="size-5 mr-3 text-blue-500 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Mulai</p>
                                <p className="mt-1 font-semibold">{formatDate(event.waktu_mulai)}</p>
                            </div>
                        </div>

                        <div className="flex items-start text-gray-600 dark:text-gray-300 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                            <Clock className="size-5 mr-3 text-blue-500 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Selesai</p>
                                <p className="mt-1 font-semibold">{formatDate(event.waktu_berakhir)}</p>
                            </div>
                        </div>

                        <div className="flex items-start text-gray-600 dark:text-gray-300 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                            <Calendar className="size-5 mr-3 text-orange-500 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Batas Pendaftaran</p>
                                <p className="mt-1 font-semibold">{formatDate(event.batas_pendaftaran)}</p>
                            </div>
                        </div>

                        <div className="flex items-start text-gray-600 dark:text-gray-300 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                            <Users className="size-5 mr-3 text-green-500 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Kuota</p>
                                <p className="mt-1 font-semibold">{event.kuota_peserta} peserta</p>
                            </div>
                        </div>
                        {/* Lokasi */}
                        <div className="flex items-start text-gray-600 dark:text-gray-300 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                            <MapPin className="size-5 mr-3 text-red-500 mt-0.5 flex-shrink-0" />
                            <div className="flex flex-col">
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Lokasi</p>
                                {lat && lng ? (
                                    <a
                                        href={`https://www.google.com/maps?q=${lat},${lng}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-1 font-semibold text-blue-600 hover:underline flex items-center"
                                    >
                                        <span className="w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
                                        {event.nama_lokasi || "Lihat di Google Maps"}
                                    </a>
                                ) : event.lokasi_kegiatan ? (
                                    <a
                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.lokasi_kegiatan)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-1 font-semibold text-blue-600 hover:underline flex items-center"
                                    >
                                        <span className="w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
                                        {event.nama_lokasi || "Lihat di Google Maps"}
                                    </a>
                                ) : (
                                    <span className="mt-1 font-semibold text-gray-500">Lokasi tidak tersedia</span>
                                )}
                            </div>
                        </div>



                    </div>

                    {/* Admin Actions */}
                    <div className="flex flex-wrap gap-3 mb-6">
                        <button
                            onClick={onEditEvent}
                            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                            <Edit className="size-4 mr-2" />
                            Edit Event
                        </button>


                        <button
                            onClick={onToggleQRCode}
                            className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                        >
                            <QrCode className="size-4 mr-2" />
                            QR Code
                        </button>

                        {event.link_pendaftaran && (
                            <a
                                href={event.link_pendaftaran}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors font-medium"
                            >
                                <Share2 className="size-4 mr-2" />
                                Link Pendaftaran
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* Event Description */}
            {event.deskripsi_kegiatan && (
                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white/90">Deskripsi Kegiatan</h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                        {event.deskripsi_kegiatan}
                    </p>
                </div>
            )}
        </div>
    );
}