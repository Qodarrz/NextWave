import { useState, type SetStateAction, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ComponentCard from "../../components/common/ComponentCard";
import DefaultInputs from "../../components/form/form-elements/DefaultInputsEdit";
import DropzoneComponent from "../../components/form/form-elements/DropZoneEdit";
import DropzoneSertifComponent, { type DropzoneSertifRef } from "../../components/form/form-elements/DropZoneSertifEdit";
import { toast } from "react-toastify";

interface EventData {
  id: number;
  kategori_id: string;
  judul_kegiatan: string;
  deskripsi_kegiatan: string;
  lokasi_kegiatan: string;
  nama_lokasi: string;
  flyer_kegiatan: string;
  waktu_mulai: string;
  waktu_berakhir: string;
  batas_pendaftaran: string;
  kuota_peserta: string;
  has_certificate: boolean;
  status: string;
  peserta_terdaftar?: number;
  certificate_template?: {
    template_url: string;
    mapping_schema: any;
  };
}

export default function EditEvent() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [hasCertificate, setHasCertificate] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [formData, setFormData] = useState({
        kategori_id: "",
        judul_kegiatan: "",
        deskripsi_kegiatan: "",
        lokasi_kegiatan: "",
        nama_lokasi: "",
        waktu_mulai: "",
        waktu_berakhir: "",
        batas_pendaftaran: "",
        kuota_peserta: "",
    });
    const [flyerFile, setFlyerFile] = useState<File | null>(null);
    const [templateFile, setTemplateFile] = useState<File | null>(null);
    const [existingFlyer, setExistingFlyer] = useState<string | null>(null);
    const [existingTemplate, setExistingTemplate] = useState<string | null>(null);
    const [pesertaTerdaftar, setPesertaTerdaftar] = useState(0);

    const sertifRef = useRef<DropzoneSertifRef>(null);

    // Parse lokasi_kegiatan dari string "LatLng(lat, lng)" ke object
    const parseLocation = (locationString: string) => {
        if (!locationString) return null;
        
        try {
            // Handle format "LatLng(lat, lng)"
            const match = locationString.match(/LatLng\(([^,]+),\s*([^)]+)\)/);
            if (match) {
                const lat = parseFloat(match[1]);
                const lng = parseFloat(match[2]);
                return { lat, lng };
            }
            
            // Handle JSON string format
            const parsed = JSON.parse(locationString);
            if (parsed.lat && parsed.lng) {
                return { lat: parsed.lat, lng: parsed.lng };
            }
            
            return null;
        } catch (error) {
            console.error("Error parsing location:", error);
            return null;
        }
    };

    // Format date untuk form input (YYYY-MM-DDTHH:mm)
    const formatDateForInput = (dateString: string) => {
        if (!dateString) return "";
        try {
            const date = new Date(dateString);
            return date.toISOString().slice(0, 16);
        } catch (error) {
            console.error("Error formatting date:", error);
            return dateString;
        }
    };

    // Fetch event data
    useEffect(() => {
        const fetchEventData = async () => {
            try {
                setIsLoading(true);
                const token = localStorage.getItem('token');
                const response = await fetch(`${import.meta.env.VITE_API_URL}/kegiatan/${id}`, {
                    headers: token ? {
                        'Authorization': `Bearer ${token}`
                    } : {}
                });

                if (!response.ok) {
                    throw new Error(`Gagal mengambil data event: ${response.status}`);
                }

                const result = await response.json();
                
                if (!result.data) {
                    throw new Error("Data event tidak ditemukan");
                }

                const eventData: EventData = result.data;
                const locationObj = parseLocation(eventData.lokasi_kegiatan);

                // Set form data
                setFormData({
                    kategori_id: eventData.kategori_id?.toString() || "",
                    judul_kegiatan: eventData.judul_kegiatan || "",
                    deskripsi_kegiatan: eventData.deskripsi_kegiatan || "",
                    lokasi_kegiatan: locationObj ? JSON.stringify(locationObj) : "",
                    nama_lokasi: eventData.nama_lokasi || "",
                    waktu_mulai: formatDateForInput(eventData.waktu_mulai),
                    waktu_berakhir: formatDateForInput(eventData.waktu_berakhir),
                    batas_pendaftaran: formatDateForInput(eventData.batas_pendaftaran),
                    kuota_peserta: eventData.kuota_peserta?.toString() || "",
                });

                // Set certificate state
                setHasCertificate(eventData.has_certificate || false);

                // Set existing files
                if (eventData.flyer_kegiatan) {
                    setExistingFlyer(eventData.flyer_kegiatan);
                }

                if (eventData.certificate_template?.template_url) {
                    setExistingTemplate(eventData.certificate_template.template_url);
                }

                // Set peserta terdaftar untuk validasi kuota
                if (eventData.peserta_terdaftar) {
                    setPesertaTerdaftar(eventData.peserta_terdaftar);
                }

                // Set mapping schema if exists
                if (eventData.certificate_template?.mapping_schema && sertifRef.current) {
                    setTimeout(() => {
                        sertifRef.current?.setMappingSchema(eventData.certificate_template.mapping_schema);
                    }, 1000);
                }

                console.log("Event data loaded:", eventData);
                console.log("Parsed location:", locationObj);
                console.log("Mapping schema:", eventData.certificate_template?.mapping_schema);

            } catch (error: any) {
                console.error("Error fetching event data:", error);
                toast.error(error.message || "Gagal memuat data event");
                navigate('/admin/events');
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchEventData();
        }
    }, [id, navigate]);

    const handleCertificateChange = (value: string) => {
        const booleanValue = value === "true";
        setHasCertificate(booleanValue);
        if (!booleanValue) {
            setTemplateFile(null);
            setExistingTemplate(null);
        }
    };

    const handleFormChange = (name: string, value: unknown) => {
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFlyerUpload = (file: File | null) => {
        setFlyerFile(file);
        // Jika upload file baru, reset existing flyer
        if (file) {
            setExistingFlyer(null);
        }
    };

    const handleTemplateUpload = (file: File) => {
        setTemplateFile(file);
        // Jika upload file baru, reset existing template
        setExistingTemplate(null);
        console.log("Template sertifikat diupload:", file.name);
    };

    const handleSubmit = async (e: { preventDefault: () => void; }) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Validasi form - untuk PATCH tidak semua field wajib
            if (!formData.judul_kegiatan || !formData.deskripsi_kegiatan) {
                toast.error("Harap isi judul dan deskripsi kegiatan");
                setIsSubmitting(false);
                return;
            }

            // Validasi kuota
            if (formData.kuota_peserta) {
                const newKuota = parseInt(formData.kuota_peserta);
                if (newKuota > 0 && newKuota < pesertaTerdaftar) {
                    toast.error(`Kuota tidak boleh kurang dari jumlah peserta terdaftar (${pesertaTerdaftar})`);
                    setIsSubmitting(false);
                    return;
                }
            }

            // Prepare form data untuk dikirim ke backend dengan PATCH
            const submitData = new FormData();

            // Hanya tambahkan field yang ada nilainya (partial update)
            if (formData.kategori_id) submitData.append("kategori_id", formData.kategori_id);
            if (formData.judul_kegiatan) submitData.append("judul_kegiatan", formData.judul_kegiatan);
            if (formData.deskripsi_kegiatan) submitData.append("deskripsi_kegiatan", formData.deskripsi_kegiatan);
            if (formData.lokasi_kegiatan) submitData.append("lokasi_kegiatan", formData.lokasi_kegiatan);
            if (formData.nama_lokasi) submitData.append("nama_lokasi", formData.nama_lokasi);
            if (formData.waktu_mulai) submitData.append("waktu_mulai", formData.waktu_mulai);
            if (formData.waktu_berakhir) submitData.append("waktu_berakhir", formData.waktu_berakhir);
            if (formData.batas_pendaftaran) submitData.append("batas_pendaftaran", formData.batas_pendaftaran);
            if (formData.kuota_peserta) submitData.append("kuota_peserta", formData.kuota_peserta);

            // Tambahkan file dan opsi sertifikat
            submitData.append("has_certificate", hasCertificate.toString());
            
            // Handle flyer - jika ada file baru atau keep existing
            if (flyerFile) {
                submitData.append("flyer_kegiatan", flyerFile);
            } else if (existingFlyer) {
                // Untuk PATCH, jika tidak ada file baru, kita tidak perlu kirim apa-apa
                // karena backend akan tetap menggunakan existing file
            }

            if (hasCertificate) {
                // Handle template file
                if (templateFile) {
                    submitData.append("template_file", templateFile);
                } else if (existingTemplate) {
                    // Untuk PATCH, jika tidak ada file baru, kita tidak perlu kirim apa-apa
                }

                // Ambil mapping schema
                let mappingSchema;
                if (sertifRef.current) {
                    mappingSchema = sertifRef.current.getMappingSchema();
                    console.log("Mapping schema yang dikirim:", mappingSchema);
                    
                    // Kirim mapping schema hanya jika ada perubahan
                    if (mappingSchema && mappingSchema.elements.length > 0) {
                        submitData.append("mapping_schema", JSON.stringify(mappingSchema));
                    }
                }
            }

            // Debug: cek apa yang dikirim
            console.log("Form Data:", formData);
            console.log("Has Certificate:", hasCertificate);
            console.log("Flyer File:", flyerFile);
            console.log("Template File:", templateFile);
            console.log("Existing Flyer:", existingFlyer ? "Ada" : "Tidak ada");
            console.log("Existing Template:", existingTemplate ? "Ada" : "Tidak ada");

            // Kirim data ke backend untuk PATCH update
            const response = await fetch(`${import.meta.env.VITE_API_URL}/kegiatan/${id}`, {
                method: "PATCH", // ✅ UBAH KE PATCH
                body: submitData,
                credentials: "include",
                headers: {
                    authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Gagal mengupdate kegiatan");
            }

            const result = await response.json();
            toast.success("Kegiatan berhasil diupdate!");
            console.log("Response dari server:", result);

            // Redirect ke halaman detail event
            navigate(`/admin/view-event/events/${id}`);

        } catch (error: any) {
            console.error("Error updating kegiatan:", error);
            toast.error(error.message || "Terjadi kesalahan saat mengupdate kegiatan");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        navigate(`/admin/events/${id}`);
    };

    // Loading state
    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
                <div className="max-w-6xl mx-auto">
                    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6 animate-pulse">
                        <div className="h-6 bg-gray-200 rounded dark:bg-gray-700 w-1/4 mb-6"></div>
                        <div className="space-y-6">
                            <div className="w-full h-64 bg-gray-200 rounded-lg dark:bg-gray-700"></div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="h-12 bg-gray-200 rounded dark:bg-gray-700"></div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <ComponentCard title="Edit Event">
                <div className="gap-6">
                    <div className="space-y-6">
                        <DropzoneComponent 
                            onFileUpload={handleFlyerUpload} 
                            existingFile={existingFlyer}
                        />
                        <DefaultInputs
                            formData={formData}
                            hasCertificate={hasCertificate}
                            onFormChange={handleFormChange}
                            onCertificateChange={handleCertificateChange}
                        />

                        {hasCertificate && (
                            <div>
                                <DropzoneSertifComponent
                                    ref={sertifRef}
                                    onFileUpload={handleTemplateUpload}
                                    existingFile={existingTemplate}
                                />
                            </div>
                        )}

                        {/* Info peserta terdaftar untuk validasi kuota */}
                        {pesertaTerdaftar > 0 && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                                <p className="text-sm text-yellow-800">
                                    <strong>Info:</strong> Saat ini ada <strong>{pesertaTerdaftar}</strong> peserta yang sudah terdaftar. 
                                    Kuota baru tidak boleh kurang dari jumlah ini.
                                </p>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="pt-4 flex gap-3">
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className={`px-4 py-2 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                                    isSubmitting
                                        ? "bg-gray-400 cursor-not-allowed"
                                        : "bg-blue-600 hover:bg-blue-700"
                                }`}
                            >
                                {isSubmitting ? "Menyimpan..." : "Update Event"}
                            </button>
                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={isSubmitting}
                                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            </ComponentCard>
        </div>
    );
}