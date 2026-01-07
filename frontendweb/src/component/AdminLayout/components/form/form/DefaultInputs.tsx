import { useState, useEffect } from "react";
import Label from "../Label.tsx";
import Input from "../input/InputField.tsx";
import Select from "../Select.tsx";
import DatePicker from "../date-picker.tsx";
import MapPicker from "./MapPicker.tsx"; // sesuaikan path

export default function DefaultInputs({
  formData,
  hasCertificate,
  onFormChange,
  onCertificateChange
}) {
  const [kategoriOptions, setKategoriOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const certificateOptions = [
    { value: "true", label: "Ya" },
    { value: "false", label: "Tidak" },
  ];

  // Fetch kategori data from API
  useEffect(() => {
    const fetchKategori = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${import.meta.env.VITE_API_URL}/kategori`);
        if (!response.ok) {
          throw new Error('Gagal mengambil data kategori');
        }
        const data = await response.json();

        const options = data.data.map(kategori => ({
          value: kategori.id.toString(),
          label: kategori.nama_kategori
        }));

        setKategoriOptions(options);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchKategori();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onFormChange(name, value);
  };

  const handleSelectChange = (name, value) => {
    onFormChange(name, value);
  };

  const handleDateChange = (name, dates, dateString) => {
    onFormChange(name, dateString);
  };

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="kategori_id">Kategori Kegiatan</Label>
        {loading ? (
          <p>Memuat kategori...</p>
        ) : error ? (
          <p className="text-red-500">Error: {error}</p>
        ) : (
          <Select
            options={kategoriOptions}
            placeholder="Pilih kategori"
            value={formData.kategori_id}
            onChange={(value) => handleSelectChange("kategori_id", value)}
            className="dark:bg-dark-900"
          />
        )}
      </div>

      <div>
        <Label htmlFor="judul_kegiatan">Judul Kegiatan</Label>
        <Input
          type="text"
          id="judul_kegiatan"
          name="judul_kegiatan"
          value={formData.judul_kegiatan}
          onChange={handleInputChange}
          placeholder="Masukkan judul kegiatan"
        />
      </div>

      <div>
        <Label htmlFor="deskripsi_kegiatan">Deskripsi Kegiatan</Label>
        <textarea
          id="deskripsi_kegiatan"
          name="deskripsi_kegiatan"
          value={formData.deskripsi_kegiatan}
          onChange={handleInputChange}
          placeholder="Masukkan deskripsi kegiatan"
          rows={4}
          className="w-full px-3 py-2 border rounded-md border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-dark-900"
        />
      </div>

      <div className="space-y-4">
        {/* Map Picker */}
        <div className="space-y-2">
          <Label htmlFor="lokasi_kegiatan">Lokasi Kegiatan</Label>

          <div className="border rounded-md overflow-hidden shadow-sm">
            <MapPicker
              defaultPosition={{ lat: 0, lng: 0 }}
              onSelect={(latlng) => handleSelectChange("lokasi_kegiatan", latlng)}
            />
          </div>

          {formData.lokasi_kegiatan && (
            <div className="mt-2 text-sm text-gray-700 dark:text-gray-300">
              <span className="font-medium">Koordinat terpilih:</span>{" "}
              {formData.lokasi_kegiatan.lat.toFixed(6)}, {formData.lokasi_kegiatan.lng.toFixed(6)}
            </div>
          )}
        </div>

        {/* Nama lokasi */}
        <div className="space-y-2">
          <Label htmlFor="nama_lokasi">Nama Lokasi</Label>
          <Input
            type="text"
            id="nama_lokasi"
            name="nama_lokasi"
            value={formData.nama_lokasi || ""}
            onChange={handleInputChange}
            placeholder="Masukkan nama lokasi"
          />
        </div>
      </div>



      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <DatePicker
            id="waktu_mulai"
            label="Waktu Mulai"
            placeholder="Pilih waktu mulai"
            value={formData.waktu_mulai}
            onChange={(dates, dateString) => handleDateChange("waktu_mulai", dates, dateString)}
          />
        </div>

        <div>
          <DatePicker
            id="waktu_berakhir"
            label="Waktu Berakhir"
            placeholder="Pilih waktu berakhir"
            value={formData.waktu_berakhir}
            onChange={(dates, dateString) => handleDateChange("waktu_berakhir", dates, dateString)}
          />
        </div>
      </div>

      <div>
        <DatePicker
          id="batas_pendaftaran"
          label="Batas Pendaftaran"
          placeholder="Pilih batas pendaftaran"
          value={formData.batas_pendaftaran}
          onChange={(dates, dateString) => handleDateChange("batas_pendaftaran", dates, dateString)}
        />
      </div>

      <div>
        <Label htmlFor="kuota_peserta">Kuota Peserta</Label>
        <Input
          type="number"
          id="kuota_peserta"
          name="kuota_peserta"
          value={formData.kuota_peserta}
          onChange={handleInputChange}
          placeholder="Masukkan kuota peserta"
          min="0"
        />
      </div>

      <div>
        <Label>Apakah memiliki sertifikat?</Label>
        <Select
          options={certificateOptions}
          placeholder="Pilih opsi"
          value={hasCertificate}
          onChange={(value) => onCertificateChange(value)}
          className="dark:bg-dark-900"
        />
      </div>
    </div>
  );
}