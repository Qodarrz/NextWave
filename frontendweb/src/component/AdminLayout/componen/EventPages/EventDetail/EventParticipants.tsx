import { Users, UserCheck, UserX, Clock, UserMinus } from "lucide-react";

interface EventParticipantsProps {
  event: any;
  formatDate: (dateString: string) => string;
}

export default function EventParticipants({ event, formatDate }: EventParticipantsProps) {
  if (!event.pendaftaran || event.pendaftaran.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white/90">Daftar Peserta</h3>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Users className="size-12 mx-auto mb-3 opacity-50" />
          <p>Belum ada peserta yang terdaftar</p>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'hadir':
        return <UserCheck className="size-4 text-green-600" />;
      case 'terdaftar':
        return <Users className="size-4 text-blue-600" />;
      case 'waiting_list':
        return <Clock className="size-4 text-orange-600" />;
      case 'tidak_hadir':
        return <UserX className="size-4 text-red-600" />;
      default:
        return <UserMinus className="size-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'hadir':
        return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      case 'terdaftar':
        return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
      case 'waiting_list':
        return 'text-orange-600 bg-orange-50 dark:bg-orange-900/20';
      case 'tidak_hadir':
        return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-800/50';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'hadir':
        return 'Hadir';
      case 'terdaftar':
        return 'Terdaftar';
      case 'waiting_list':
        return 'Waiting List';
      case 'tidak_hadir':
        return 'Tidak Hadir';
      default:
        return 'Unknown';
    }
  };

  // Hitung statistik peserta
  const participantStats = {
    terdaftar: event.pendaftaran.filter((p: any) => p.status_pendaftaran === 'terdaftar' && (!p.status_kehadiran || p.status_kehadiran === 'pending')).length,
    hadir: event.pendaftaran.filter((p: any) => p.status_kehadiran === 'hadir').length,
    tidakHadir: event.pendaftaran.filter((p: any) => p.status_kehadiran === 'tidak_hadir').length,
    waitingList: event.pendaftaran.filter((p: any) => p.status_pendaftaran === 'waiting_list').length,
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Daftar Peserta</h3>
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
          <Users className="size-4 mr-1" />
          <span>{event.pendaftaran.length} Peserta</span>
        </div>
      </div>

      <div className="space-y-3">
        {event.pendaftaran.map((pendaftar: any, index: number) => {
          // Tentukan status yang akan ditampilkan
          const displayStatus = pendaftar.status_kehadiran || pendaftar.status_pendaftaran || 'unknown';
          
          return (
            <div
              key={pendaftar.id}
              className="flex items-center justify-between p-4 border border-gray-100 dark:border-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-full font-semibold text-sm">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-white/90">
                    {pendaftar.user?.nama_lengkap || 'Nama tidak tersedia'}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {pendaftar.user?.email || 'Email tidak tersedia'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(displayStatus)}`}>
                  {getStatusIcon(displayStatus)}
                  <span>{getStatusText(displayStatus)}</span>
                </div>
                
                <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                  <div>Terdaftar:</div>
                  <div className="font-medium">{formatDate(pendaftar.createdAt)}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-800">
        <div className="grid grid-cols-4 gap-3 text-center">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-blue-600 font-bold text-lg">
              {participantStats.terdaftar}
            </div>
            <div className="text-blue-600 text-sm">Terdaftar</div>
          </div>
          <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-green-600 font-bold text-lg">
              {participantStats.hadir}
            </div>
            <div className="text-green-600 text-sm">Hadir</div>
          </div>
          <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <div className="text-red-600 font-bold text-lg">
              {participantStats.tidakHadir}
            </div>
            <div className="text-red-600 text-sm">Tidak Hadir</div>
          </div>
          <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <div className="text-orange-600 font-bold text-lg">
              {participantStats.waitingList}
            </div>
            <div className="text-orange-600 text-sm">Waiting List</div>
          </div>
        </div>
      </div>
    </div>
  );
}