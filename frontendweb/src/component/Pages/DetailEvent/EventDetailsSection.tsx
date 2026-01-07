import React from 'react';

interface EventDetailsSectionProps {
  waktu_mulai: string;
  waktu_berakhir: string;
  nama_lokasi: string;
  lokasi_kegiatan: string;
  batas_pendaftaran: string;
  has_certificate: boolean;
  isEventEnded: boolean;
  isUserLoggedIn: boolean;
}

const EventDetailsSection: React.FC<EventDetailsSectionProps> = ({
  waktu_mulai,
  waktu_berakhir,
  nama_lokasi,
  lokasi_kegiatan,
  batas_pendaftaran,
  has_certificate,
  isEventEnded,
  isUserLoggedIn
}) => {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Detail Acara</h2>
        <div className="space-y-4">
          <div className="pb-3 border-b border-gray-200">
            <p className="text-sm text-gray-600 mb-1">Waktu Mulai</p>
            <p className="font-semibold text-gray-900">
              {formatTime(waktu_mulai)}
            </p>
          </div>
          <div className="pb-3 border-b border-gray-200">
            <p className="text-sm text-gray-600 mb-1">Waktu Berakhir</p>
            <p className="font-semibold text-gray-900">
              {formatTime(waktu_berakhir)}
            </p>
          </div>
          <div className="pb-3 border-b border-gray-200">
            <p className="text-sm text-gray-600 mb-1">Lokasi</p>
            <p className="font-semibold text-gray-900">{nama_lokasi || lokasi_kegiatan || "Lokasi tidak tersedia"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Batas Pendaftaran</p>
            <p className="font-semibold text-gray-900">{formatDate(batas_pendaftaran)}</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Informasi Penting</h2>
        <ul className="space-y-3 text-gray-700">
          <li className="flex items-start">
            <span className="text-purple-500 mr-2">•</span>
            <span>Pastikan untuk hadir 15 menit sebelum acara dimulai</span>
          </li>
          <li className="flex items-start">
            <span className="text-purple-500 mr-2">•</span>
            <span>Bawa bukti pendaftaran (e-ticket) yang telah dikirimkan via email</span>
          </li>
          <li className="flex items-start">
            <span className="text-purple-500 mr-2">•</span>
            <span>Dress code: business casual</span>
          </li>
          <li className="flex items-start">
            <span className="text-purple-500 mr-2">•</span>
            <span>Untuk pertanyaan lebih lanjut, hubungi contact person yang tertera</span>
          </li>
          {has_certificate && (
            <li className="flex items-start text-green-600 font-medium">
              <span className="text-green-500 mr-2">•</span>
              <span>Acara ini menyediakan sertifikat untuk peserta yang hadir</span>
            </li>
          )}
          {isEventEnded && has_certificate && (
            <li className="flex items-start text-green-600 font-medium">
              <span className="text-green-500 mr-2">•</span>
              <span>Event telah selesai, peserta yang hadir dapat mengklaim sertifikat</span>
            </li>
          )}
          {!isUserLoggedIn && (
            <li className="flex items-start text-blue-600 font-medium">
              <span className="text-blue-500 mr-2">•</span>
              <span>Login diperlukan untuk mendaftar event</span>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default EventDetailsSection;