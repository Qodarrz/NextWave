import React, { useState, useEffect } from 'react';
import Icon from '@mdi/react';
import { mdiCertificate, mdiPlayCircle } from '@mdi/js';

interface StatsCardsProps {
  profile: any;
  loading: boolean;
}

interface StatsData {
  success: boolean;
  data: {
    sertifikat: number;
    event_selesai: number;
  };
}

const StatsCards: React.FC<StatsCardsProps> = ({ profile, loading }) => {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);

  // Fetch stats data from API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError(null);

        // Corrected API URL - using VITE_API_URL from your environment
        const apiUrl = `${import.meta.env.VITE_API_URL}/kegiatan/selesai`;
        const token = localStorage.getItem("token");

        const response = await fetch(apiUrl, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });



        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: StatsData = await response.json();

        if (data.success) {
          setStats(data);
        } else {
          throw new Error('Failed to fetch stats data');
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
        setStatsError('Gagal memuat data statistik');
      } finally {
        setStatsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const SkeletonCard = () => (
    <div className="bg-white rounded-xl shadow-md p-4 md:p-5 flex items-center border border-gray-100">
      <div className="bg-gray-300 p-3 rounded-full mr-4 animate-pulse">
        <div className="w-6 h-6"></div>
      </div>
      <div className="flex-1">
        <div className="bg-gray-300 h-6 w-16 rounded-full animate-pulse mb-2"></div>
        <div className="bg-gray-200 h-4 w-24 rounded-full animate-pulse"></div>
      </div>
    </div>
  );

  // Show skeleton if either profile or stats are loading
  if (loading || statsLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  // Show error state if there's an error
  if (statsError) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-4 md:p-5 flex items-center border border-red-100">
          <div className="bg-red-100 p-3 rounded-full mr-4">
            <Icon path={mdiCertificate} size={1} className="text-red-500" />
          </div>
          <div>
            <p className="text-lg font-semibold text-red-600">Error</p>
            <p className="text-gray-600">Gagal memuat data</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-4 md:p-5 flex items-center border border-red-100">
          <div className="bg-red-100 p-3 rounded-full mr-4">
            <Icon path={mdiPlayCircle} size={1} className="text-red-500" />
          </div>
          <div>
            <p className="text-lg font-semibold text-red-600">Error</p>
            <p className="text-gray-600">Gagal memuat data</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8">
      {/* Certificate Card */}
      <div className="bg-white rounded-xl shadow-md p-4 md:p-5 flex items-center hover:shadow-lg transition-all duration-300 border border-purple-100 transform hover:-translate-y-1">
        <div className="bg-[#4B3483] bg-opacity-10 p-3 rounded-full mr-4">
          <Icon path={mdiCertificate} size={1} className="text-white" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-800">
            {stats?.data?.sertifikat || 0}
          </p>
          <p className="text-gray-600">Sertifikat</p>
        </div>
      </div>

      {/* Completed Events Card */}
      <div className="bg-white rounded-xl shadow-md p-4 md:p-5 flex items-center hover:shadow-lg transition-all duration-300 border border-blue-100 transform hover:-translate-y-1">
        <div className="bg-[#4B3483] bg-opacity-10 p-3 rounded-full mr-4">
          <Icon path={mdiPlayCircle} size={1} className="text-white" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-800">
            {stats?.data?.event_selesai || 0}
          </p>
          <p className="text-gray-600">Event Selesai</p>
        </div>
      </div>
    </div>
  );
};

export default StatsCards;