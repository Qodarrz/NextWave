import React, { useState, useEffect } from 'react';
import Icon from '@mdi/react';
import { mdiCertificate, mdiDownload, mdiAlertCircle, mdiCheckCircle, mdiEmoticonSad } from '@mdi/js';

interface Certificate {
  id: number;
  certificate_id: string | null;
  certificate_url: string;
  certificate_data: any;
  is_completed: boolean;
  tanggal_diclaim: string | null;
  is_claimed: boolean;
  is_visible: boolean;
  user: {
    id: number;
    nama_lengkap: string;
    email: string;
  };
  kegiatan: {
    id: number;
    judul_kegiatan: string;
    waktu_mulai: string;
    waktu_berakhir: string;
    kategori: {
      id: number;
      nama_kategori: string;
    };
  };
  status_pendaftaran: string;
}

interface CertificatesProps {
  profile: any;
  loading: boolean;
}

const Certificates: React.FC<CertificatesProps> = ({ profile, loading }) => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loadingCertificates, setLoadingCertificates] = useState(true);
  const [downloading, setDownloading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const API_URL = import.meta.env.VITE_API_URL + '/claim' || 'http://localhost:5656/api';

  // Fetch certificates dari API
  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setLoadingCertificates(true);
        setError(null);
        
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Token tidak ditemukan, silahkan login kembali');
          return;
        }

        const response = await fetch(`${API_URL}/user`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }

        const result = await response.json();
        
        if (result.success) {
          setCertificates(result.data);
        } else {
          setError(result.message || 'Gagal mengambil data sertifikat');
        }
      } catch (err) {
        console.error('Error fetching certificates:', err);
        setError('Terjadi kesalahan saat mengambil data sertifikat');
      } finally {
        setLoadingCertificates(false);
      }
    };

    fetchCertificates();
  }, [API_URL]);

  // Function untuk download sertifikat
  const handleDownload = async (certificateId: number, certificateUrl: string) => {
    try {
      setDownloading(certificateId);
      setError(null);

      const token = localStorage.getItem('token');
      if (!token) {
        setError('Token tidak ditemukan, silahkan login kembali');
        return;
      }

      // Update status download di backend
      const downloadResponse = await fetch(`${API_URL}/${certificateId}/download`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!downloadResponse.ok) {
        throw new Error(`Download failed: ${downloadResponse.status}`);
      }

      const downloadResult = await downloadResponse.json();
      
      if (downloadResult.success) {
        // Dapatkan URL download yang sebenarnya
        const downloadUrl = certificateUrl || downloadResult.data.download_url;
        
        if (downloadUrl) {
          // Buat elemen anchor untuk download
          const link = document.createElement('a');
          link.href = downloadUrl;
          
          // Extract filename dari URL atau buat nama file default
          const filename = downloadUrl.split('/').pop() || `sertifikat-${certificateId}.pdf`;
          link.download = filename;
          
          // Tambahkan ke DOM, klik, dan hapus
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
        
        // Update local state
        setCertificates(prev => 
          prev.map(cert => 
            cert.id === certificateId 
              ? { 
                  ...cert, 
                  is_completed: true, 
                  tanggal_diclaim: new Date().toISOString(),
                  is_claimed: true,
                  certificate_id: downloadResult.data.certificate_id || cert.certificate_id,
                  certificate_data: downloadResult.data.certificate_data || cert.certificate_data
                }
              : cert
          )
        );
      } else {
        throw new Error(downloadResult.message || 'Gagal mendownload sertifikat');
      }
    } catch (err) {
      console.error('Error downloading certificate:', err);
      setError('Terjadi kesalahan saat mendownload sertifikat');
    } finally {
      setDownloading(null);
    }
  };

  // Function untuk download semua sertifikat sekaligus
  const handleDownloadAll = async () => {
    const unclaimedCertificates = certificates.filter(cert => !cert.is_claimed);
    
    for (const cert of unclaimedCertificates) {
      await handleDownload(cert.id, cert.certificate_url);
      // Tunggu sebentar antara download untuk menghindari overload
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  };

  // Format tanggal
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  };

  // Skeleton loading
  const SkeletonCertificates = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="border rounded-xl p-4 flex items-center bg-gradient-to-br from-white to-gray-50 border-gray-200">
          <div className="bg-gray-300 p-3 rounded-lg mr-4 animate-pulse">
            <div className="w-8 h-8"></div>
          </div>
          <div className="flex-1">
            <div className="bg-gray-300 h-5 w-40 rounded-full animate-pulse mb-2"></div>
            <div className="bg-gray-200 h-4 w-32 rounded-full animate-pulse mb-3"></div>
            <div className="bg-gray-300 h-4 w-20 rounded-full animate-pulse"></div>
          </div>
        </div>
      ))}
    </div>
  );

  // Empty State Component
  const EmptyCertificates = () => (
    <div className="text-center py-12 px-4">
      <div className="max-w-md mx-auto">
        {/* Icon */}
        <div className="bg-gradient-to-br from-purple-100 to-indigo-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
          <Icon 
            path={mdiEmoticonSad} 
            size={2} 
            className="text-purple-500" 
          />
        </div>
        
        {/* Title */}
        <h3 className="text-2xl font-bold text-gray-800 mb-3">
          Belum Mendapatkan Sertifikat
        </h3>
        
        {/* Description */}
        <p className="text-gray-600 mb-6 leading-relaxed">
          Saat ini Anda belum memiliki sertifikat. Selesaikan kegiatan atau pelatihan 
          untuk mendapatkan sertifikat pertama Anda. Sertifikat akan muncul otomatis 
          setelah Anda menyelesaikan kegiatan yang eligible.
        </p>
        
        {/* Tips Section */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left">
          <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
            <Icon path={mdiCertificate} size={0.8} className="mr-2" />
            Cara Mendapatkan Sertifikat:
          </h4>
          <ul className="text-blue-700 text-sm space-y-1">
            <li>• Selesaikan kegiatan atau pelatihan yang diikuti</li>
            <li>• Pastikan memenuhi semua persyaratan kegiatan</li>
            <li>• Tunggu hingga sertifikat diproses oleh penyelenggara</li>
            <li>• Cek kembali halaman ini setelah menyelesaikan kegiatan</li>
          </ul>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button 
            onClick={() => window.location.href = '/activities'}
            className="px-6 py-3 bg-gradient-to-r from-[#4B3483] to-[#3A2969] text-white rounded-lg hover:shadow-lg transition-all duration-200 font-medium transform hover:scale-105"
          >
            Jelajahi Kegiatan
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium"
          >
            Refresh Halaman
          </button>
        </div>
        
        {/* Additional Info */}
        <div className="mt-6 text-xs text-gray-500">
          <p>Butuh bantuan? Hubungi tim support kami untuk informasi lebih lanjut.</p>
        </div>
      </div>
    </div>
  );

  // Error state
  if (error) {
    return (
      <div className="text-center py-10">
        <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Icon path={mdiAlertCircle} size={1.5} className="text-red-500" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Terjadi Kesalahan</h3>
        <p className="text-gray-500 mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-200"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  // Loading state
  if (loading || loadingCertificates) {
    return <SkeletonCertificates />;
  }

  // Empty state - Tampilkan komponen EmptyCertificates ketika tidak ada sertifikat
  if (!certificates || certificates.length === 0) {
    return <EmptyCertificates />;
  }

  return (
    <div>
      {/* Stats Summary */}
      <div className="mb-6 p-4 bg-gradient-to-r from-[#4B3483] to-[#3A2969] rounded-lg text-white">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold">Total Sertifikat</h3>
            <p className="text-2xl font-bold">{certificates.length} Sertifikat</p>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-90">
              {certificates.filter(cert => cert.is_claimed).length} sudah di-download
            </p>
            <p className="text-sm opacity-90">
              {certificates.filter(cert => !cert.is_claimed).length} belum di-download
            </p>
          </div>
        </div>
      </div>

      {/* Certificates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {certificates.map((certificate) => (
          <div 
            key={certificate.id} 
            className={`border rounded-xl p-4 flex items-center hover:shadow-md transition-all duration-300 cursor-pointer bg-gradient-to-br from-white to-gray-50 border-gray-200 transform hover:-translate-y-1 ${
              certificate.is_claimed ? 'border-green-200 bg-green-50' : 'border-gray-200'
            }`}
          >
            <div className={`p-3 rounded-lg mr-4 ${
              certificate.is_claimed 
                ? 'bg-green-100 text-green-600' 
                : 'bg-[#4B3483] bg-opacity-10 text-white'
            }`}>
              <Icon 
                path={certificate.is_claimed ? mdiCheckCircle : mdiCertificate} 
                size={1.2} 
              />
            </div>
            
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800 mb-1">
                    {certificate.kegiatan.judul_kegiatan}
                  </h3>
                  <p className="text-sm text-gray-600 mb-1">
                    {certificate.kegiatan.kategori.nama_kategori}
                  </p>
                  <p className="text-xs text-gray-500">
                    {certificate.is_claimed 
                      ? `Didownload pada ${formatDate(certificate.tanggal_diclaim)}`
                      : 'Belum didownload'
                    }
                  </p>
                </div>
                
                {certificate.is_claimed && (
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full ml-2">
                    Sudah Download
                  </span>
                )}
              </div>
              
              <button 
                onClick={() => handleDownload(certificate.id, certificate.certificate_url)}
                disabled={downloading === certificate.id}
                className={`mt-3 text-sm font-medium flex items-center transition-colors duration-200 ${
                  certificate.is_claimed 
                    ? 'text-green-600 hover:text-green-700' 
                    : 'text-[#4B3483] hover:text-[#3A2969]'
                } ${downloading === certificate.id ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Icon 
                  path={mdiDownload} 
                  size={0.7} 
                  className="mr-1" 
                  spin={downloading === certificate.id}
                />
                {downloading === certificate.id ? 'Mendownload...' : 'Download Sertifikat'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Download All Button */}
      {certificates.some(cert => !cert.is_claimed) && (
        <div className="mt-6 text-center">
          <button 
            onClick={handleDownloadAll}
            disabled={downloading !== null}
            className={`px-6 py-2 bg-[#4B3483] text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg ${
              downloading !== null 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:bg-[#3A2969]'
            }`}
          >
            {downloading !== null ? 'Sedang Mendownload...' : 'Download Semua Sertifikat'}
          </button>
        </div>
      )}
    </div>
  );
};

export default Certificates;