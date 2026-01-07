import { useState, useEffect } from "react";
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
  initialPosition?: LatLngType | null;
}

function LocationMarker({ onSelect, initialPosition }: LocationMarkerProps) {
  const [position, setPosition] = useState<LatLng | null>(
    initialPosition ? new LatLng(initialPosition.lat, initialPosition.lng) : null
  );

  // Update position when initialPosition changes
  useEffect(() => {
    if (initialPosition) {
      const newPosition = new LatLng(initialPosition.lat, initialPosition.lng);
      setPosition(newPosition);
    }
  }, [initialPosition]);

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
  value?: LatLngType | null; // Added value prop for controlled component
}

export default function MapPicker({ onSelect, defaultPosition, value }: MapPickerProps) {
  // Posisi default di tengah Indonesia
  const indonesiaCenter = { lat: -2.5489, lng: 118.0149 };
  // Batasan wilayah Indonesia
  const indonesiaBounds = [
    [ -10.5, 95.0 ], // Southwest (batas bawah kiri)
    [ 5.5, 141.0 ]   // Northeast (batas atas kanan)
  ] as L.LatLngBoundsExpression;

  // Determine center position - prefer value, then defaultPosition, then fallback to Indonesia center
  const centerPosition = value || defaultPosition || indonesiaCenter;

  return (
    <MapContainer
      center={centerPosition}
      zoom={value ? 10 : 5} // Zoom lebih dekat jika ada value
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
      <LocationMarker onSelect={onSelect} initialPosition={value} />
    </MapContainer>
  );
}