import React from 'react';
import Icon from '@mdi/react';
import { mdiMapMarker } from '@mdi/js';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

interface EventLocationMapProps {
  mapPosition: [number, number];
  nama_lokasi: string;
  lokasi_kegiatan: string;
}

const EventLocationMap: React.FC<EventLocationMapProps> = ({
  mapPosition,
  nama_lokasi,
  lokasi_kegiatan
}) => {
  return (
    <div className="mt-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 shadow-sm border border-gray-200">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <div className="bg-red-100 p-2 rounded-lg mr-3">
          <Icon path={mdiMapMarker} size={1} className="text-red-500" />
        </div>
        Lokasi Acara
      </h2>
      <div className="h-64 md:h-96 rounded-xl overflow-hidden shadow-lg border border-gray-300 relative z-0">
        <MapContainer
          center={mapPosition}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution=''
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={mapPosition}>
            <Popup>
              {nama_lokasi || lokasi_kegiatan || "Lokasi Acara"}
            </Popup>
          </Marker>
        </MapContainer>
      </div>
      <p className="mt-4 text-gray-700 text-lg">
        <strong className="text-gray-900">Alamat: </strong>
        {nama_lokasi || "Lokasi tidak tersedia"}
      </p>
    </div>
  );
};

export default EventLocationMap;