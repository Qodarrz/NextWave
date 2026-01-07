import { useState, type SetStateAction, useRef } from "react";
import ComponentCard from "../../components/common/ComponentCard";
import DefaultInputs from "../../components/form/form-elements/DefaultInputs";
import DropzoneComponent from "../../components/form/form-elements/DropZone";
import DropzoneSertifComponent, { type DropzoneSertifRef } from "../../components/form/form-elements/DropZoneSertif";
import { toast } from "react-toastify";

export default function AddEvent() {
    const [hasCertificate, setHasCertificate] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        kategori_id: "",
        judul_kegiatan: "",
        deskripsi_kegiatan: "",
        lokasi_kegiatan: "",
        waktu_mulai: "",
        waktu_berakhir: "",
        batas_pendaftaran: "",
        kuota_peserta: "",
    });
    const [flyerFile, setFlyerFile] = useState<File | null>(null);
    const [templateFile, setTemplateFile] = useState<File | null>(null);

    const sertifRef = useRef<DropzoneSertifRef>(null);

    const handleCertificateChange = (value: string) => {
        const booleanValue = value === "true";
        setHasCertificate(booleanValue);
        if (!booleanValue) {
            setTemplateFile(null);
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
    };

    const handleTemplateUpload = (file: File) => {
        setTemplateFile(file);
        console.log("Template sertifikat diupload:", file.name);
    };

    const handleSubmit = async (e: { preventDefault: () => void; }) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Validasi form
            if (!formData.kategori_id || !formData.judul_kegiatan || !formData.deskripsi_kegiatan ||
                !formData.lokasi_kegiatan || !formData.waktu_mulai || !formData.waktu_berakhir ||
                !formData.batas_pendaftaran) {
                toast.error("Harap isi semua field yang wajib diisi");
                setIsSubmitting(false);
                return;
            }

            if (!flyerFile) {
                toast.error("Harap upload flyer kegiatan");
                setIsSubmitting(false);
                return;
            }

            if (hasCertificate && !templateFile) {
                toast.error("Harap upload template sertifikat");
                setIsSubmitting(false);
                return;
            }

            // Prepare form data untuk dikirim ke backend
            const submitData = new FormData();

            // Tambahkan data form
            Object.keys(formData).forEach(key => {
                submitData.append(key, formData[key as keyof typeof formData]);
            });

            // Tambahkan file dan opsi sertifikat
            submitData.append("has_certificate", hasCertificate.toString());
            submitData.append("flyer_kegiatan", flyerFile);

            if (hasCertificate && templateFile) {
                submitData.append("template_file", templateFile);

                // ✅ PERBAIKI DI SINI - AMBIL MAPPING SCHEMA BUKAN CANVAS DATA
                let mappingSchema;

                if (sertifRef.current) {
                    // Ambil mapping schema saja, bukan canvasData yang berisi imageSrc
                    mappingSchema = sertifRef.current.getMappingSchema();
                    console.log("Mapping schema yang dikirim:", mappingSchema);
                } else {
                    // Default schema jika tidak ada data
                    mappingSchema = {
                        elements: [],
                        canvasWidth: 800,
                        canvasHeight: 600
                    };
                }

                // ✅ KIRIM HANYA MAPPING SCHEMA (tanpa imageSrc)
                submitData.append("mapping_schema", JSON.stringify(mappingSchema));
            }

            // Debug: cek apa yang dikirim
            console.log("Has Certificate:", hasCertificate);
            console.log("Template File:", templateFile);
            console.log("Mapping Schema:", hasCertificate && templateFile ? "Ada" : "Tidak ada");

            // Kirim data ke backend
            const response = await fetch(`${import.meta.env.VITE_API_URL}/kegiatan`, {
                method: "POST",
                body: submitData,
                credentials: "include",
                headers: {
                    authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Gagal membuat kegiatan");
            }

            const result = await response.json();
            toast.success("Kegiatan berhasil dibuat!");
            console.log("Response dari server:", result);

            // Reset form setelah berhasil
            setFormData({
                kategori_id: "",
                judul_kegiatan: "",
                deskripsi_kegiatan: "",
                lokasi_kegiatan: "",
                waktu_mulai: "",
                waktu_berakhir: "",
                batas_pendaftaran: "",
                kuota_peserta: "",
            });
            setHasCertificate(false);
            setFlyerFile(null);
            setTemplateFile(null);

        } catch (error) {
            console.error("Error creating kegiatan:", error);
            toast.error(error.message || "Terjadi kesalahan saat membuat kegiatan");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div>
            <ComponentCard title="Tambah Event Baru">
                <div className="gap-6">
                    <div className="space-y-6">
                        <DropzoneComponent onFileUpload={handleFlyerUpload} />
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
                                />
                            </div>
                        )}

                        {/* Submit Button */}
                        <div className="pt-4">
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className={`px-4 py-2 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${isSubmitting
                                    ? "bg-gray-400 cursor-not-allowed"
                                    : "bg-blue-600 hover:bg-blue-700"
                                    }`}
                            >
                                {isSubmitting ? "Menyimpan..." : "Tambah Event"}
                            </button>
                        </div>
                    </div>
                </div>
            </ComponentCard>
        </div>
    );
}