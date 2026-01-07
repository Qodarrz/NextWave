import { Download, Award, Users, UserCheck, UserX } from "lucide-react";
import Badge from "../../../components/ui/badge/Badge";

interface EventDetailSidebarProps {
  showQRCode: boolean;
  qrCodeUrl: string;
  event: any;
  participantStats: any;
  onDownloadQRCode: () => void;
  formatDate: (dateString: string) => string;
}

export default function EventDetailSidebar({
  showQRCode,
  qrCodeUrl,
  event,
  participantStats,
  onDownloadQRCode,
  formatDate
}: EventDetailSidebarProps) {
  return (
    <div className="space-y-6">
      {/* QR Code Card */}
      {showQRCode && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">QR Code Event</h3>
            <button 
              onClick={onDownloadQRCode}
              className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="size-4 mr-1" />
              Download
            </button>
          </div>
          <div className="text-center">
            <img 
              src={qrCodeUrl} 
              alt="QR Code Event"
              className="w-48 h-48 mx-auto rounded-lg border border-gray-200 dark:border-gray-700"
            />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
              Scan untuk melihat detail event
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              Event ID: {event.id}
            </p>
          </div>
        </div>
      )}

      {/* Quick Stats Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white/90">Statistik Peserta</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center">
              <Users className="size-4 mr-2 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Total Peserta</span>
            </div>
            <span className="font-bold text-blue-600 dark:text-blue-400">{participantStats.total}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center">
              <UserCheck className="size-4 mr-2 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium text-green-700 dark:text-green-300">Hadir</span>
            </div>
            <span className="font-bold text-green-600 dark:text-green-400">{participantStats.attended}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <div className="flex items-center">
              <UserX className="size-4 mr-2 text-orange-600 dark:text-orange-400" />
              <span className="text-sm font-medium text-orange-700 dark:text-orange-300">Pending</span>
            </div>
            <span className="font-bold text-orange-600 dark:text-orange-400">{participantStats.pending}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <div className="flex items-center">
              <Users className="size-4 mr-2 text-gray-600 dark:text-gray-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Kuota Tersedia</span>
            </div>
            <span className="font-bold text-gray-600 dark:text-gray-400">{participantStats.available}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
            <span>Kapasitas</span>
            <span>{participantStats.total} / {event.kuota_peserta}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
              style={{ 
                width: `${Math.min((participantStats.total / event.kuota_peserta) * 100, 100)}%` 
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Event ID Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
        <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white/90">Informasi Event</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Event ID:</span>
            <span className="font-mono text-gray-700 dark:text-gray-300">{event.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Kategori:</span>
            <span className="text-gray-700 dark:text-gray-300">{event.kategori?.nama_kategori}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Status:</span>
            <Badge color={event.status === 'published' ? 'success' : 'warning'} size="sm">
              {event.status}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Dibuat:</span>
            <span className="text-gray-700 dark:text-gray-300">{formatDate(event.createdAt)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Diupdate:</span>
            <span className="text-gray-700 dark:text-gray-300">{formatDate(event.updatedAt)}</span>
          </div>
        </div>
      </div>

      {/* Certificate Info */}
      {event.certificate_template && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
          <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white/90">Sertifikat</h3>
          <div className="flex items-center text-green-600 dark:text-green-400">
            <Award className="size-5 mr-2" />
            <span className="font-medium">Template tersedia</span>
          </div>
        </div>
      )}
    </div>
  );
}