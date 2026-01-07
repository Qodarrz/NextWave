import { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L, { LatLng } from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface LatLngType {
  lat: number;
  lng: number;
}

interface LocationMarkerProps {
  onSelect: (latlng: LatLngType) => void;
}

function LocationMarker({ onSelect }: LocationMarkerProps) {
  const [position, setPosition] = useState<LatLng | null>(null);

  useMapEvents({
    click(e) {
      setPosition(e.latlng);
      onSelect(e.latlng);
    },
  });

  return position ? <Marker position={position} /> : null;
}

interface MapPickerProps {
  onSelect: (latlng: LatLngType) => void;
  defaultPosition?: LatLngType;
}

export default function MapPicker({ onSelect, defaultPosition }: MapPickerProps) {
  // Posisi default di tengah Indonesia
  const indonesiaCenter = { lat: -2.5489, lng: 118.0149 };
  // Batasan wilayah Indonesia
  const indonesiaBounds = [
    [ -10.5, 95.0 ], // Southwest (batas bawah kiri)
    [ 5.5, 141.0 ]   // Northeast (batas atas kanan)
  ] as L.LatLngBoundsExpression;

  return (
    <MapContainer
      center={defaultPosition || indonesiaCenter}
      zoom={5}
      style={{ height: "400px", width: "100%" }}
      minZoom={5}
      maxZoom={12}
      maxBounds={indonesiaBounds}
      maxBoundsViscosity={1.0} // Mencegah user drag keluar dari bounds
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <LocationMarker onSelect={onSelect} />
    </MapContainer>
  );
}