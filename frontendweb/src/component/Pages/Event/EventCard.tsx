import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '@mdi/react';
import { mdiCalendar, mdiMapMarker, mdiTicket, mdiImage } from '@mdi/js';
import ConfirmationModal from './ConfirmationModal';

interface EventData {
  id: number;
  kategori_id: number;
  judul_kegiatan: string;
  deskripsi_kegiatan: string;
  nama_lokasi: string;
  flyer_kegiatan: string;
  waktu_mulai: string;
  waktu_berakhir: string;
  batas_pendaftaran: string;
  has_certificate: boolean;
  status: string;
  created_by: number;
  created_at: string;
  updated_at: string;
  kategori: {
    id: number;
    nama_kategori: string;
    slug: string;
    kategori_logo: string | null;
    created_at: string;
    updated_at: string;
    kegiatan: { id: number }[];
  };
}

interface EventCardProps {
  event: EventData;
  onRegister: (eventId: number) => Promise<boolean>;
  isRegistered: boolean;
  isUserLoggedIn: boolean; // Tambah prop untuk status login
}

const EventCard: React.FC<EventCardProps> = ({ 
  event, 
  onRegister, 
  isRegistered, 
  isUserLoggedIn 
}) => {
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [, setRegistrationStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const { month, day } = (() => {
    const date = new Date(event.waktu_mulai);
    return {
      month: date.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase(),
      day: date.getDate()
    };
  })();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleRegisterClick = (e: React.MouseEvent) => {
    e.preventDefault();
    
    // Cek apakah user sudah login
    if (!isUserLoggedIn) {
      // Tampilkan alert atau redirect ke halaman login
      alert('Silakan login terlebih dahulu untuk mendaftar event.');
      // Atau bisa juga redirect ke halaman login:
      // window.location.href = '/login';
      return;
    }
    
    setShowModal(true);
  };

  const handleConfirmRegistration = async () => {
    setIsLoading(true);
    try {
      const success = await onRegister(event.id);
      if (success) {
        setRegistrationStatus('success');
        setTimeout(() => {
          setShowModal(false);
          setRegistrationStatus('idle');
        }, 1500);
      } else {
        setRegistrationStatus('error');
      }
    } catch (error) {
      setRegistrationStatus('error');
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseModal = () => {
    if (!isLoading) {
      setShowModal(false);
      setRegistrationStatus('idle');
    }
  };

  const isRegistrationOpen = () => {
    const now = new Date();
    const registrationDeadline = new Date(event.batas_pendaftaran);
    return now < registrationDeadline;
  };

  // Fungsi untuk menentukan tampilan button berdasarkan status login dan pendaftaran
  const renderActionButton = () => {
    if (isRegistered) {
      return (
        <span className="text-xs font-medium text-green-600 bg-green-100 py-1.5 px-3 rounded">
          Terdaftar
        </span>
      );
    }

    if (!isRegistrationOpen()) {
      return (
        <span className="text-xs font-medium text-red-600 bg-red-100 py-1.5 px-3 rounded">
          Pendaftaran Ditutup
        </span>
      );
    }

    // Jika user belum login, tampilkan button disabled dengan warna abu
    if (!isUserLoggedIn) {
      return (
        <button
          className="bg-gray-400 text-gray-200 text-xs font-medium py-1.5 px-3 rounded cursor-not-allowed"
          disabled
          title="Silakan login untuk mendaftar"
        >
          Daftar
        </button>
      );
    }

    // Jika user sudah login dan pendaftaran masih terbuka
    return (
      <button
        className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium py-1.5 px-3 rounded transition-colors duration-300"
        onClick={handleRegisterClick}
      >
        Daftar
      </button>
    );
  };

  return (
    <>
      <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer transform hover:-translate-y-0.5 group border border-gray-100">
        <Link to={`/event/${event.id}`} className="block">
          <div className="relative h-48 bg-gradient-to-br from-purple-500 to-indigo-700 flex items-center justify-center">
            <img
              src={event.flyer_kegiatan}
              alt={event.judul_kegiatan}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />

            {/* Fallback icon if image doesn't load */}
            {!event.flyer_kegiatan && (
              <div className="flex items-center justify-center w-full h-full bg-gray-100">
                <Icon path={mdiImage} size={2} color="#bbb" />
              </div>
            )}

            <div className="absolute top-3 right-3 w-10 h-10 bg-white rounded-md shadow-sm flex flex-col items-center justify-center">
              <span className="text-xs font-bold text-gray-800">{month}</span>
              <span className="text-sm font-bold text-gray-800">{day}</span>
            </div>

            <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button className="bg-white text-purple-600 font-medium py-1.5 px-3 rounded text-xs transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 shadow-sm">
                Lihat Detail
              </button>
            </div>
          </div>

          <div className="p-3">
            <h3 className="text-sm font-medium text-gray-900 mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors h-10">
              {event.judul_kegiatan}
            </h3>

            <div className="flex items-center text-gray-500 mb-2">
              <Icon path={mdiCalendar} size={0.6} className="mr-1 text-gray-400" />
              <span className="text-xs">{formatDate(event.waktu_mulai)}</span>
            </div>

            <div className="flex items-center text-gray-500 mb-3">
              <Icon path={mdiMapMarker} size={0.6} className="mr-1 text-gray-400" />
              <span className="text-xs line-clamp-1">{event.nama_lokasi}</span>
            </div>
          </div>

        </Link>

        <div className="flex justify-between items-center pt-2 border-t border-gray-100 p-3">
          <div className="flex items-center">
            <Icon path={mdiTicket} size={0.7} className="text-purple-600 mr-1" />
            <span className="text-xs font-medium text-gray-700">{event.has_certificate ? 'Bersertifikat' : 'Tidak Bersertifikat'}</span>
          </div>

          {renderActionButton()}
        </div>
      </div>

      <ConfirmationModal
        isOpen={showModal}
        onClose={handleCloseModal}
        onConfirm={handleConfirmRegistration}
        eventTitle={event.judul_kegiatan}
        isLoading={isLoading}
      />
    </>
  );
};

export default EventCard;