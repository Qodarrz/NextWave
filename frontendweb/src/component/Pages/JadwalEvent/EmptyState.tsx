// component/Pages/JadwalEvent/EmptyState.tsx
import React from "react";
import { Link } from "react-router-dom";

export const EmptyState: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-24 pb-12 px-4 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Jadwal Kegiatan Saya
          </h1>
          <p className="text-gray-600 text-lg">
            Lihat semua kegiatan yang telah Anda daftar
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-32 h-32 mx-auto mb-6 bg-purple-100 rounded-full flex items-center justify-center">
            <svg className="w-16 h-16 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-3">
            Belum ada kegiatan terdaftar
          </h3>
          <p className="text-gray-600 mb-8 text-lg max-w-md mx-auto">
            Anda belum mendaftar pada kegiatan apapun. Yuk eksplor kegiatan seru yang tersedia!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/event"
              className="inline-flex items-center px-8 py-4 bg-[#4B3483] text-white font-medium rounded-lg hover:bg-[#3a2e66] transition-all duration-200 transform hover:-translate-y-1 shadow-lg hover:shadow-xl"
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Jelajahi Kegiatan
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center px-8 py-4 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:border-[#4B3483] hover:text-[#4B3483] transition-all duration-200"
            >
              Lihat Profil Saya
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};