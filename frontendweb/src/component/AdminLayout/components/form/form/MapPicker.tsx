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
  return (
    <MapContainer
      center={defaultPosition || { lat: 0, lng: 0 }}
      zoom={2}
      style={{ height: "400px", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <LocationMarker onSelect={onSelect} />
    </MapContainer>
  );
}
