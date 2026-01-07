import React from 'react';
import Icon from '@mdi/react';
import { mdiImage } from '@mdi/js';

interface EventImagePanelProps {
  flyer_kegiatan: string;
  judul_kegiatan: string;
}

const EventImagePanel: React.FC<EventImagePanelProps> = ({ 
  flyer_kegiatan, 
  judul_kegiatan 
}) => {
  return (
    <div className="w-full lg:w-1/2">
      <div className="bg-gray-200 rounded-2xl h-[300px] md:h-[500px] lg:h-[600px] flex items-center justify-center overflow-hidden shadow-lg">
        {flyer_kegiatan ? (
          <img
            src={flyer_kegiatan}
            alt={judul_kegiatan}
            className="w-full h-full object-cover rounded-2xl"
          />
        ) : (
          <div className="text-center text-gray-500">
            <Icon path={mdiImage} size={3} className="mx-auto mb-2" />
            <p>Gambar tidak tersedia</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventImagePanel;