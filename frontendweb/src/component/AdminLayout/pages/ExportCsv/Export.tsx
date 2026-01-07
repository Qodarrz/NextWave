// src/components/export/ExportSection.tsx
import { useState } from "react";
import { 
  Download, 
  User, 
  Calendar, 
  FileText, 
  Users, 
  BarChart3 
} from "lucide-react";
import Badge from "../../components/ui/badge/Badge";

export default function ExportSection() {
  const [loading, setLoading] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<{
    [key: string]: { success: boolean; message: string };
  }>({});

  const exportEndpoints = [
    {
      key: "users",
      label: "Export Users",
      description: "Download semua data pengguna",
      endpoint: "/export/users",
      icon: User,
      color: "success",
      stats: "Data pengguna sistem"
    },
    {
      key: "kegiatan",
      label: "Export Events", 
      description: "Download semua data kegiatan/event",
      endpoint: "/export/kegiatan",
      icon: Calendar,
      color: "primary",
      stats: "Data kegiatan & event"
    },
    {
      key: "pendaftaran",
      label: "Export Pendaftaran",
      description: "Download data pendaftaran event",
      endpoint: "/export/pendaftaran", 
      icon: FileText,
      color: "warning",
      stats: "Data registrasi event"
    },
    {
      key: "community-posts",
      label: "Export Community",
      description: "Download postingan komunitas",
      endpoint: "/export/community-posts",
      icon: Users,
      color: "info",
      stats: "Postingan & diskusi"
    },
    {
      key: "statistics",
      label: "Export Statistics", 
      description: "Download statistik sistem",
      endpoint: "/export/statistics",
      icon: BarChart3,
      color: "error",
      stats: "Statistik lengkap"
    }
  ];

  const handleExport = async (endpoint: string, key: string) => {
    setLoading(key);
    setExportStatus(prev => ({
      ...prev,
      [key]: { success: false, message: "Memulai export..." }
    }));

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}${endpoint}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Convert to blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      // Get filename from content-disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1].replace(/"/g, '')
        : `${key}_export.csv`;
      
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setExportStatus(prev => ({
        ...prev,
        [key]: { success: true, message: "Download berhasil!" }
      }));

    } catch (error) {
      console.error('Export error:', error);
      setExportStatus(prev => ({
        ...prev,
        [key]: { success: false, message: "Gagal mengekspor data" }
      }));
    } finally {
      setLoading(null);
      // Clear status after 3 seconds
      setTimeout(() => {
        setExportStatus(prev => {
          const newStatus = { ...prev };
          delete newStatus[key];
          return newStatus;
        });
      }, 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl">
            <Download className="text-primary size-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Export Data
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Download data sistem dalam format CSV
            </p>
          </div>
        </div>
      </div>

      {/* Export Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 min-h-[220px] md:gap-6 items-stretch">
        {exportEndpoints.map((item) => (
          <div 
            key={item.key}
            className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6 min-h-[180px] h-full hover:shadow-md transition-shadow duration-200"
          >
            {/* Icon Section */}
            <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${
              item.color === 'success' ? 'bg-green-100 dark:bg-green-500/20' :
              item.color === 'primary' ? 'bg-blue-100 dark:bg-blue-500/20' :
              item.color === 'warning' ? 'bg-yellow-100 dark:bg-yellow-500/20' :
              item.color === 'info' ? 'bg-cyan-100 dark:bg-cyan-500/20' :
              'bg-red-100 dark:bg-red-500/20'
            }`}>
              <item.icon className={`size-6 ${
                item.color === 'success' ? 'text-green-600 dark:text-green-400' :
                item.color === 'primary' ? 'text-blue-600 dark:text-blue-400' :
                item.color === 'warning' ? 'text-yellow-600 dark:text-yellow-400' :
                item.color === 'info' ? 'text-cyan-600 dark:text-cyan-400' :
                'text-red-600 dark:text-red-400'
              }`} />
            </div>

            {/* Content Section */}
            <div className="flex flex-col justify-between mt-5 h-[calc(100%-3.5rem)]">
              <div>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {item.stats}
                </span>
                <h4 className="mt-1 font-bold text-gray-800 text-title-sm dark:text-white/90">
                  {item.label}
                </h4>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                  {item.description}
                </p>
              </div>

              {/* Action Section */}
              <div className="flex items-end justify-between mt-4">
                <div className="flex-1">
                  {exportStatus[item.key] && (
                    <Badge 
                      color={exportStatus[item.key].success ? "success" : "error"}
                      className="text-xs"
                    >
                      {exportStatus[item.key].message}
                    </Badge>
                  )}
                </div>
                
                <button
                  onClick={() => handleExport(item.endpoint, item.key)}
                  disabled={loading === item.key}
                  className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                    loading === item.key
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-800'
                      : `${
                          item.color === 'success' ? 'bg-green-500 hover:bg-green-600' :
                          item.color === 'primary' ? 'bg-blue-500 hover:bg-blue-600' :
                          item.color === 'warning' ? 'bg-yellow-500 hover:bg-yellow-600' :
                          item.color === 'info' ? 'bg-cyan-500 hover:bg-cyan-600' :
                          'bg-red-500 hover:bg-red-600'
                        } text-white`
                  }`}
                >
                  {loading === item.key ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <Download className="size-3" />
                      Export
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Event Participants Export Section */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-xl dark:bg-purple-500/20">
              <Users className="text-purple-600 size-6 dark:text-purple-400" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 dark:text-white/90">
                Export Peserta Event
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Download data peserta berdasarkan event ID
              </p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <input
              type="number"
              placeholder="Masukkan Event ID"
              id="eventIdInput"
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            <button
              onClick={() => {
                const eventId = (document.getElementById('eventIdInput') as HTMLInputElement)?.value;
                if (eventId) {
                  handleExport(`/export/event-participants/${eventId}`, 'event-participants');
                } else {
                  setExportStatus(prev => ({
                    ...prev,
                    'event-participants': { success: false, message: "Masukkan Event ID" }
                  }));
                  setTimeout(() => {
                    setExportStatus(prev => {
                      const newStatus = { ...prev };
                      delete newStatus['event-participants'];
                      return newStatus;
                    });
                  }, 3000);
                }
              }}
              disabled={loading === 'event-participants'}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-500 rounded-lg hover:bg-purple-600 transition-colors ${
                loading === 'event-participants' ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {loading === 'event-participants' ? (
                <>
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Download className="size-4" />
                  Export Peserta
                </>
              )}
            </button>
          </div>
        </div>
        
        {exportStatus['event-participants'] && (
          <div className="mt-3">
            <Badge 
              color={exportStatus['event-participants'].success ? "success" : "error"}
            >
              {exportStatus['event-participants'].message}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}