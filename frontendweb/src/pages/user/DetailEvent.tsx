import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { mdiArrowLeft } from '@mdi/js';
import Icon from '@mdi/react';
import EventImagePanel from '../../component/Pages/DetailEvent/EventImagePanel';
import EventInfoCard from '../../component/Pages/DetailEvent/EventInfoCard';
import EventActionButtons from '../../component/Pages/DetailEvent/EventActionButtons';
import EventLocationMap from '../../component/Pages/DetailEvent/EventLocationMap';
import EventDetailsSection from '../../component/Pages/DetailEvent/EventDetailsSection';
import EventDetailSkeleton from '../../component/Pages/DetailEvent/EventDetailSkeleton';

// Interfaces
interface CertificateTemplate {
  id: number;
  event_id: number;
  template_url: string;
  mapping_schema: string;
  createdAt: string;
  updatedAt: string;
}

interface Creator {
  id: number;
  nama_lengkap: string;
  email: string;
}

interface Kategori {
  id: number;
  nama_kategori: string;
  slug: string;
  kategori_logo: string | null;
  created_at: string;
  updated_at: string;
}

interface EventData {
  id: number;
  kategori_id: number;
  judul_kegiatan: string;
  deskripsi_kegiatan: string;
  lokasi_kegiatan: string;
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
  kategori: Kategori;
  creator: Creator;
  certificate_template: CertificateTemplate | null;
  kuota_peserta?: number;
  kuota_info?: {
    terdaftar: number;
    waiting_list: number;
    tersedia: number;
  };
}

interface RegistrationStatus {
  isRegistered: boolean;
  hasClaimedCertificate?: boolean;
  attendanceStatus?: 'present' | 'absent' | null;
}

const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [, setClaimStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [registrationMessage, setRegistrationMessage] = useState('');
  const [userRegistrationStatus, setUserRegistrationStatus] = useState<RegistrationStatus | null>(null);
  const [mapPosition, setMapPosition] = useState<[number, number]>([-6.2088, 106.8456]);
  const [isUserLoggedIn, setIsUserLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsUserLoggedIn(!!token);
  }, []);

  const parseLocation = (locationString: string) => {
    try {
      const match = locationString.match(/LatLng\(([^,]+),\s*([^)]+)\)/);
      if (match && match.length >= 3) {
        const lat = parseFloat(match[1]);
        const lng = parseFloat(match[2]);
        return [lat, lng];
      }

      const parsed = JSON.parse(locationString);
      if (Array.isArray(parsed) && parsed.length === 2) {
        return parsed;
      }
    } catch (e) {
      console.error('Error parsing location:', e);
    }

    return null;
  };

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${import.meta.env.VITE_API_URL}/kegiatan/${id}`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: { data: EventData } = await response.json();
        setEvent(data.data);

        if (data.data.lokasi_kegiatan) {
          const coords = parseLocation(data.data.lokasi_kegiatan);
          if (coords) {
            setMapPosition(coords as [number, number]);
          }
        }

        await checkUserRegistrationStatus(data.data.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
        console.error('Failed to fetch event:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEvent();
    }
  }, [id]);

  const checkUserRegistrationStatus = async (eventId: number) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/pendaftaran/my-registrations/${eventId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();

        const hasAttendance = data.data?.kehadiran !== null;

        setUserRegistrationStatus({
          isRegistered: true,
          hasClaimedCertificate: data.data?.sertifikat_claimed || false,
          attendanceStatus: hasAttendance ? 'present' : 'absent'
        });
      } else if (response.status === 404) {
        setUserRegistrationStatus({
          isRegistered: false,
          attendanceStatus: null
        });
      }
    } catch (err) {
      console.error('Failed to check registration status:', err);
    }
  };

  const isEventEnded = event ? new Date() > new Date(event.waktu_berakhir) : false;

  const handleLoginRedirect = () => {
    navigate('/login', {
      state: {
        from: `/event/${id}`,
        message: 'Silakan login terlebih dahulu untuk mendaftar event'
      }
    });
  };

  const handleRegister = async () => {
    if (!event || !id) return;

    if (!isUserLoggedIn) {
      handleLoginRedirect();
      return;
    }

    setIsRegistering(true);
    setRegistrationStatus('idle');
    setRegistrationMessage('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/pendaftaran/daftar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          kegiatan_id: parseInt(id)
        })
      });

      const data = await response.json();

      if (response.ok) {
        setRegistrationStatus('success');
        setRegistrationMessage('Pendaftaran berhasil!');
        setUserRegistrationStatus({
          isRegistered: true,
          attendanceStatus: 'absent'
        });
      } else {
        setRegistrationStatus('error');
        setRegistrationMessage(data.message || 'Terjadi kesalahan saat mendaftar');
      }
    } catch (err) {
      setRegistrationStatus('error');
      setRegistrationMessage('Terjadi kesalahan jaringan');
      console.error('Registration error:', err);
    } finally {
      setIsRegistering(false);
    }
  };

  const handleClaimCertificate = async () => {
    if (!event || !id) return;

    if (!userRegistrationStatus?.isRegistered) {
      alert('Maaf, Anda tidak terdaftar pada event ini');
      return;
    }

    if (userRegistrationStatus.attendanceStatus !== 'present') {
      alert('Maaf, hanya peserta yang hadir yang dapat mengklaim sertifikat');
      return;
    }

    setIsClaiming(true);
    setClaimStatus('idle');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/sertifikat/klaim`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          kegiatan_id: parseInt(id)
        })
      });

      const data = await response.json();

      if (response.ok) {
        setClaimStatus('success');
        navigate(`/sertifikat/${data.certificate_id}`);
      } else {
        setClaimStatus('error');
        alert(data.message || 'Terjadi kesalahan saat mengklaim sertifikat');
      }
    } catch (err) {
      setClaimStatus('error');
      alert('Terjadi kesalahan jaringan');
      console.error('Certificate claim error:', err);
    } finally {
      setIsClaiming(false);
    }
  };

  if (loading) {
    return (
      <div className="">
        <EventDetailSkeleton />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen max-w-7xl mx-auto py-8 pt-20 md:mt-1 px-4 md:px-6 flex flex-col justify-center items-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😔</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Event Tidak Ditemukan</h2>
          <p className="text-gray-600 mb-6 max-w-md">
            {error || 'Event yang Anda cari tidak ditemukan atau mungkin telah dihapus.'}
          </p>
          <Link
            to="/event"
            className="inline-flex items-center px-6 py-3 border border-transparent rounded-md bg-[#4B3483] text-white hover:bg-[#5A3D95] transition-colors"
          >
            <Icon path={mdiArrowLeft} size={0.8} className="mr-2" />
            Kembali ke Daftar Event
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="min-h-screen max-w-7xl mx-auto py-8 pt-20 md:mt-1 px-4 md:px-6">
        <Link
          to="/event"
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md bg-[#4B3483] text-white hover:bg-[#5A3D95] mb-6 transition-colors shadow-sm"
        >
          <Icon path={mdiArrowLeft} size={0.8} className="mr-2" />
          Kembali ke Event
        </Link>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Panel Kiri - Gambar */}
          <EventImagePanel 
            flyer_kegiatan={event.flyer_kegiatan}
            judul_kegiatan={event.judul_kegiatan}
          />

          {/* Panel Kanan - Konten Teks */}
          <div className="w-full lg:w-1/2">
            {event.kategori && (
              <span className="inline-block bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 text-sm font-medium px-3 py-1 rounded-full mb-4 border border-purple-200">
                {event.kategori.nama_kategori}
              </span>
            )}

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
              {event.judul_kegiatan || "Judul Event"}
            </h1>

            <div className="space-y-4 mb-8">
              <p className="text-gray-700 leading-relaxed text-lg">
                {event.deskripsi_kegiatan || "Deskripsi kegiatan tidak tersedia."}
              </p>
            </div>

            {/* Info Card */}
            <EventInfoCard 
              waktu_mulai={event.waktu_mulai}
              kuota_tersedia={event.kuota_info?.tersedia ?? event.kuota_peserta ?? 300}
            />

            {/* Action Buttons */}
            <EventActionButtons
              isEventEnded={isEventEnded}
              isUserLoggedIn={isUserLoggedIn}
              userRegistrationStatus={userRegistrationStatus}
              isRegistering={isRegistering}
              isClaiming={isClaiming}
              onRegister={handleRegister}
              onClaimCertificate={handleClaimCertificate}
              onLoginRedirect={handleLoginRedirect}
              hasCertificate={event.has_certificate}
            />

            {/* Status Messages */}
            {userRegistrationStatus?.isRegistered && (
              <div className={`mt-4 p-4 rounded-xl text-sm font-medium ${userRegistrationStatus.attendanceStatus === 'present'
                ? 'bg-green-100 text-green-800 border border-green-200'
                : userRegistrationStatus.attendanceStatus === 'absent'
                  ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                  : 'bg-blue-100 text-blue-800 border border-blue-200'
                }`}>
                {userRegistrationStatus.attendanceStatus === 'present'
                  ? '✅ Anda telah hadir dalam acara ini dan berhak mendapatkan sertifikat'
                  : userRegistrationStatus.attendanceStatus === 'absent'
                    ? '⏳ Anda terdaftar, silakan hadir di acara untuk mendapatkan sertifikat'
                    : 'Status kehadiran tidak tersedia'
                }
              </div>
            )}

            {registrationStatus === 'success' && (
              <div className="mt-4 p-4 bg-green-100 text-green-800 rounded-xl text-sm font-medium border border-green-200">
                {registrationMessage}
              </div>
            )}

            {registrationStatus === 'error' && (
              <div className="mt-4 p-4 bg-red-100 text-red-800 rounded-xl text-sm font-medium border border-red-200">
                {registrationMessage}
              </div>
            )}

            {isEventEnded && event.has_certificate && !userRegistrationStatus?.isRegistered && (
              <div className="mt-4 p-4 bg-yellow-100 text-yellow-800 rounded-xl text-sm font-medium border border-yellow-200">
                Maaf, Anda tidak terdaftar pada event ini
              </div>
            )}

            {isEventEnded && event.has_certificate && userRegistrationStatus?.isRegistered && userRegistrationStatus?.attendanceStatus !== 'present' && (
              <div className="mt-4 p-4 bg-yellow-100 text-yellow-800 rounded-xl text-sm font-medium border border-yellow-200">
                Maaf, hanya peserta yang hadir yang dapat mengklaim sertifikat
              </div>
            )}

            {event.has_certificate && (
              <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 text-green-800 rounded-xl text-sm font-medium border border-green-200">
                🎓 Acara ini menyediakan sertifikat untuk peserta yang hadir
              </div>
            )}

            {/* Login reminder for non-logged in users */}
            {!isUserLoggedIn && !isEventEnded && (
              <div className="mt-4 p-4 bg-blue-100 text-blue-800 rounded-xl text-sm font-medium border border-blue-200">
                🔐 Silakan login terlebih dahulu untuk mendaftar event ini
              </div>
            )}
          </div>
        </div>

        {/* Peta Lokasi */}
        <EventLocationMap 
          mapPosition={mapPosition}
          nama_lokasi={event.nama_lokasi}
          lokasi_kegiatan={event.lokasi_kegiatan}
        />

        {/* Informasi tambahan */}
        <EventDetailsSection
          waktu_mulai={event.waktu_mulai}
          waktu_berakhir={event.waktu_berakhir}
          nama_lokasi={event.nama_lokasi}
          lokasi_kegiatan={event.lokasi_kegiatan}
          batas_pendaftaran={event.batas_pendaftaran}
          has_certificate={event.has_certificate}
          isEventEnded={isEventEnded}
          isUserLoggedIn={isUserLoggedIn}
        />

        {/* Informasi penyelenggara */}
        {event.creator && (
          <div className="mt-8 bg-gray-50 rounded-2xl p-6 shadow-sm border border-purple-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Penyelenggara</h2>
            <div className="flex items-center">
              <div className="bg-gray-400 text-white rounded-full w-12 h-12 flex items-center justify-center mr-4 shadow-md">
                {event.creator.nama_lengkap.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{event.creator.nama_lengkap}</p>
                <p className="text-gray-600">{event.creator.email}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetail;