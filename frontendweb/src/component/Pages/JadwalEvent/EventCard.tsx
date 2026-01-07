// component/Pages/JadwalEvent/EventCard.tsx
import React from "react";
import type { PendaftaranKegiatan } from "./types";

interface EventCardProps {
  event: PendaftaranKegiatan;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Tanggal tidak valid";

    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "--:--";

    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "terdaftar":
      case "dikonfirmasi":
        return "bg-purple-100 text-purple-800 border border-purple-200";
      case "menunggu":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200";
      case "ditolak":
        return "bg-red-100 text-red-800 border border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "terdaftar":
        return "Terdaftar";
      case "dikonfirmasi":
        return "Terkonfirmasi";
      case "menunggu":
        return "Menunggu Konfirmasi";
      case "ditolak":
        return "Ditolak";
      default:
        return status;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
      <div className="p-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1">
            <div className="flex items-center flex-wrap gap-2 mb-4">
              <span className="inline-flex items-center bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-medium shadow-sm">
                {event.kegiatan.kategori.nama_kategori}
              </span>

              {event.kegiatan.has_certificate && (
                <span className="inline-flex items-center bg-gradient-to-r from-purple-500 to-purple-600 text-white px-3 py-2 rounded-full text-sm font-medium shadow-sm">
                  <svg
                    className="w-4 h-4 mr-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Sertifikat
                </span>
              )}
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mb-4 leading-tight">
              {event.kegiatan.judul_kegiatan}
            </h2>

            <p className="text-gray-600 mb-6 leading-relaxed text-lg">
              {event.kegiatan.deskripsi_kegiatan}
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center text-base text-gray-600 mb-6 space-y-3 sm:space-y-0">
              <div className="flex items-center sm:mr-8">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                  <svg
                    className="w-5 h-5 text-purple-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                </div>
                <span className="font-medium">
                  {event.kegiatan.lokasi_kegiatan.alamat}
                </span>
              </div>

              <div className="flex items-center">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                  <svg
                    className="w-5 h-5 text-purple-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <div className="font-medium">
                    {formatDate(event.kegiatan.waktu_mulai)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatTime(event.kegiatan.waktu_mulai)} -{" "}
                    {formatTime(event.kegiatan.waktu_berakhir)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 lg:mt-0 lg:ml-8 flex-shrink-0">
            <div className="relative">
              <img
                src={event.kegiatan.flyer_kegiatan}
                alt={`Flyer ${event.kegiatan.judul_kegiatan}`}
                className="w-40 h-40 lg:w-48 lg:h-48 object-cover rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl"></div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-6 pt-6 border-t border-gray-100">
          <div className="flex items-center text-gray-500 mb-3 sm:mb-0">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm">
              Terdaftar pada: {formatDate(event.createdAt)}
            </span>
          </div>

          <span
            className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
              event.status_pendaftaran
            )}`}
          >
            {getStatusText(event.status_pendaftaran)}
          </span>
        </div>
      </div>
    </div>
  );
};
