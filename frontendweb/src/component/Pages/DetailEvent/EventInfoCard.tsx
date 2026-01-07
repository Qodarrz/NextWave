import React from 'react';
import Icon from '@mdi/react';
import { mdiCalendar, mdiAccountGroup } from '@mdi/js';

interface EventInfoCardProps {
  waktu_mulai: string;
  kuota_tersedia: number;
}

const EventInfoCard: React.FC<EventInfoCardProps> = ({ 
  waktu_mulai, 
  kuota_tersedia 
}) => {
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
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 mb-8 shadow-sm border border-gray-200">
      <div className="flex items-center mb-4">
        <div className="bg-purple-100 p-2 rounded-lg mr-4">
          <Icon path={mdiCalendar} size={1} className="text-purple-600" />
        </div>
        <div>
          <p className="text-sm text-gray-600">Tanggal Pelaksanaan</p>
          <p className="font-semibold text-gray-900">{formatDate(waktu_mulai)}</p>
        </div>
      </div>

      <div className="flex items-center">
        <div className="bg-purple-100 p-2 rounded-lg mr-4">
          <Icon path={mdiAccountGroup} size={1} className="text-purple-600" />
        </div>
        <div>
          <p className="text-sm text-gray-600">Kuota Tersedia</p>
          <p className="font-semibold text-gray-900">
            {kuota_tersedia} Peserta
          </p>
        </div>
      </div>
    </div>
  );
};

export default EventInfoCard;