// src/components/dashboard/DemographicCard.jsx
import React, { useEffect, useState, useMemo } from "react";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { MoreDotIcon } from "../../icons";
import { VectorMap } from "@react-jvectormap/core";
import { idnMerc } from "@react-jvectormap/indonesia";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5656/api";

export default function DemographicCard() {
  const [isOpen, setIsOpen] = useState(false);
  const [locations, setLocations] = useState([]);
  const [grouped, setGrouped] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProvince, setSelectedProvince] = useState(null);

  function toggleDropdown() {
    setIsOpen((s) => !s);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  // Fetch events
  useEffect(() => {
    let mounted = true;

    async function fetchLocations() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE}/dashboard/event/lokasi`);
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        const data = await res.json();
        if (mounted) setLocations(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Fetch lokasi error:", err);
        if (mounted) setError("Gagal memuat data lokasi.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchLocations();
    return () => (mounted = false);
  }, []);

  // Fungsi untuk parse koordinat dari berbagai format
  const parseCoordinates = (lokasiKegiatan) => {
    if (!lokasiKegiatan) return null;
    
    console.log("Parsing location:", lokasiKegiatan, "Type:", typeof lokasiKegiatan);

    // Case 1: Jika sudah object dengan properti lat dan lng
    if (typeof lokasiKegiatan === 'object' && lokasiKegiatan.lat !== undefined && lokasiKegiatan.lng !== undefined) {
      const lat = parseFloat(lokasiKegiatan.lat);
      const lng = parseFloat(lokasiKegiatan.lng);
      if (!isNaN(lat) && !isNaN(lng)) {
        return { lat, lng };
      }
    }
    
    // Case 2: Jika string "[object Object]" - skip
    if (typeof lokasiKegiatan === 'string' && lokasiKegiatan === '[object Object]') {
      console.warn('Invalid coordinate format: [object Object]');
      return null;
    }
    
    // Case 3: Jika string format "LatLng(lat, lng)"
    if (typeof lokasiKegiatan === 'string') {
      const latLngMatch = lokasiKegiatan.match(/LatLng\(([^,]+),\s*([^)]+)\)/);
      if (latLngMatch) {
        const lat = parseFloat(latLngMatch[1].trim());
        const lng = parseFloat(latLngMatch[2].trim());
        if (!isNaN(lat) && !isNaN(lng)) {
          return { lat, lng };
        }
      }
      
      // Case 4: Coba format JSON stringified object
      try {
        const parsed = JSON.parse(lokasiKegiatan);
        if (parsed && typeof parsed === 'object') {
          const lat = parseFloat(parsed.lat);
          const lng = parseFloat(parsed.lng);
          if (!isNaN(lat) && !isNaN(lng)) {
            return { lat, lng };
          }
        }
      } catch (e) {
        // Not JSON, continue to next format
      }
      
      // Case 5: Format comma separated "lat, lng"
      const coords = lokasiKegiatan.split(',');
      if (coords.length === 2) {
        const lat = parseFloat(coords[0].trim());
        const lng = parseFloat(coords[1].trim());
        if (!isNaN(lat) && !isNaN(lng)) {
          return { lat, lng };
        }
      }
    }
    
    console.warn('Could not parse coordinates:', lokasiKegiatan);
    return null;
  };

  // Group by kota untuk list + progress
  useEffect(() => {
    if (!locations.length) return;

    function extractKota(alamat) {
      if (!alamat) return "Unknown";
      const parts = alamat.split(",");
      return parts[parts.length - 1].trim() || "Unknown";
    }

    const counts = locations.reduce((acc, item) => {
      const alamat = item?.nama_lokasi ?? "";
      const kota = extractKota(alamat);
      acc[kota] = (acc[kota] || 0) + 1;
      return acc;
    }, {});

    const total = Object.values(counts).reduce((s, v) => s + v, 0) || 1;

    const arr = Object.keys(counts).map((k) => ({
      kota: k,
      count: counts[k],
      percent: Math.round((counts[k] / total) * 100),
    }));

    arr.sort((a, b) => b.count - a.count);
    setGrouped(arr);
  }, [locations]);

  // Group markers - PERBAIKAN: langsung dari locations tanpa grouping by kota
  const markers = useMemo(() => {
    if (!locations.length) return [];

    console.log("Processing locations for markers:", locations);

    const validMarkers = locations
      .map((location, index) => {
        const coords = parseCoordinates(location.lokasi_kegiatan);
        
        // Validasi koordinat
        if (!coords || isNaN(coords.lat) || isNaN(coords.lng)) {
          console.log(`Invalid coordinates for location ${index}:`, location.lokasi_kegiatan);
          return null;
        }

        // Validasi koordinat dalam wilayah Indonesia
        const inIndonesia = coords.lat >= -11 && coords.lat <= 6 && 
                           coords.lng >= 95 && coords.lng <= 141;
        
        if (!inIndonesia) {
          console.warn(`Coordinates outside Indonesia: (${coords.lat}, ${coords.lng})`);
          return null;
        }

        const kota = location.nama_lokasi ? 
          location.nama_lokasi.split(",").pop().trim() : "Unknown";

        return {
          id: `marker-${index}-${Date.now()}`,
          name: kota,
          eventCount: 1,
          eventDetails: [{
            judul: location.judul_kegiatan || 'Event Tanpa Judul',
            alamat: location.nama_lokasi || 'Nama lokasi tidak diketahui'
          }],
          latLng: [coords.lat, coords.lng],
          radius: 10 // Ukuran tetap dulu
        };
      })
      .filter(Boolean);

    console.log("Final valid markers:", validMarkers);
    return validMarkers;
  }, [locations]);

  // Handler untuk hover marker
  const handleMarkerTipShow = (event, label, index) => {
    if (markers[index]) {
      const marker = markers[index];
      label.html(`
        <div style="
          background: white; 
          padding: 12px; 
          border-radius: 8px; 
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          border: 1px solid #e2e8f0;
          font-size: 12px;
          color: #1a202c;
          max-width: 280px;
          word-wrap: break-word;
          line-height: 1.4;
        ">
          <strong style="font-size: 13px; color: #465FFF;">${marker.name}</strong>
          <div style="margin-top: 6px; color: #64748b;">
            <strong>${marker.eventCount} Event</strong>
          </div>
          <div style="margin-top: 4px; padding: 4px 0;">
            • ${marker.eventDetails[0].judul}
          </div>
        </div>
      `);
    }
  };

  // Handler untuk klik region (provinsi)
  const handleRegionClick = (event, code) => {
    setSelectedProvince(code);
  };

  // Handler untuk zoom buttons
  const handleZoomIn = () => {
    // Implement zoom in logic if needed
    console.log('Zoom in');
  };

  const handleZoomOut = () => {
    // Implement zoom out logic if needed
    console.log('Zoom out');
  };

  const handleResetZoom = () => {
    setSelectedProvince(null);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Grafik Peta Event
          </h3>
          <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
            Sebaran lokasi event di Indonesia
          </p>
        </div>
        <div className="relative inline-block">
          <button className="dropdown-toggle" onClick={toggleDropdown}>
            <MoreDotIcon className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 size-6" />
          </button>
          <Dropdown isOpen={isOpen} onClose={closeDropdown} className="w-40 p-2">
            <DropdownItem onItemClick={closeDropdown}>View More</DropdownItem>
            <DropdownItem onItemClick={closeDropdown}>Delete</DropdownItem>
          </Dropdown>
        </div>
      </div>

      {/* Map dengan marker */}
      <div className="px-4 py-6 my-6 border rounded-2xl dark:border-gray-800 sm:px-6">
        {/* Zoom Controls */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            {selectedProvince && (
              <button
                onClick={handleResetZoom}
                className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-md transition-colors"
              >
                Reset Zoom
              </button>
            )}
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={handleZoomIn}
              className="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 rounded-md"
            >
              <span className="text-lg">+</span>
            </button>
            <button
              onClick={handleZoomOut}
              className="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 rounded-md"
            >
              <span className="text-lg">−</span>
            </button>
          </div>
        </div>

        <div className="h-[300px] w-full overflow-hidden rounded-xl relative">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500">Memuat peta...</p>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-red-500">{error}</p>
            </div>
          ) : (
            <VectorMap
              map={idnMerc}
              backgroundColor="transparent"
              zoomOnScroll={true}
              zoomButtons={false}
              zoomMax={12}
              zoomMin={1}
              zoomAnimate={true}
              selectedRegions={selectedProvince ? [selectedProvince] : []}
              regionStyle={{
                initial: {
                  fill: "#D0D5DD",
                  fillOpacity: 1,
                  stroke: "#94a3b8",
                  strokeWidth: 0.5,
                  cursor: "pointer"
                },
                hover: {
                  fill: "#465fff",
                  cursor: "pointer",
                  fillOpacity: 0.7
                },
                selected: {
                  fill: "#465fff",
                  fillOpacity: 0.8
                }
              }}
              markers={markers}
              markerStyle={{
                initial: {
                  fill: "#465FFF",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                  r: 10 // Ukuran tetap
                },
                hover: {
                  fill: "#FF5733",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                  r: 12, // Sedikit lebih besar saat hover
                  cursor: "pointer"
                }
              }}
              markersSelectable={false}
              onRegionClick={handleRegionClick}
              onMarkerTipShow={handleMarkerTipShow}
              onMarkerOver={(event, index) => {
                event.target.style.fill = "#FF5733";
              }}
              onMarkerOut={(event, index) => {
                event.target.style.fill = "#465FFF";
              }}
              containerStyle={{
                width: "100%",
                height: "100%"
              }}
            />
          )}
        </div>

        {/* Legend untuk marker */}
        <div className="flex flex-wrap items-center justify-center mt-4 text-sm text-gray-600 gap-4">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-[#465FFF] rounded-full mr-2"></div>
            <span>Lokasi Event</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-[#FF5733] rounded-full mr-2"></div>
            <span>Sedang di-hover</span>
          </div>
        </div>

      </div>

      {/* List kota dengan progress */}
      <div className="space-y-5 max-h-64 overflow-y-auto pr-2">
        {loading ? (
          <p className="text-gray-500 dark:text-gray-400">Loading...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : grouped.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">Tidak ada lokasi event.</p>
        ) : (
          grouped.map((g) => (
            <div
              key={g.kota}
              className="flex items-center justify-between py-2 border-b last:border-b-0 border-gray-100 dark:border-gray-800"
            >
              <div className="flex items-center gap-3">
                <div className="items-center w-full rounded-full max-w-8">
                  {/* Icon placeholder */}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-theme-sm dark:text-white/90">
                    {g.kota}
                  </p>
                  <span className="block text-gray-500 text-theme-xs dark:text-gray-400">
                    {g.count} Event{g.count > 1 ? "s" : ""}
                  </span>
                </div>
              </div>
              <div className="flex w-full max-w-[180px] items-center gap-3 justify-end">
                <div className="relative block h-2 w-full max-w-[120px] rounded-sm bg-gray-200 dark:bg-gray-800 mr-3">
                  <div
                    className="absolute left-0 top-0 flex h-full items-center justify-center rounded-sm bg-brand-500"
                    style={{ width: `${g.percent}%` }}
                  />
                </div>
                <p className="font-medium text-gray-800 text-theme-sm dark:text-white/90">
                  {g.percent}%
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}