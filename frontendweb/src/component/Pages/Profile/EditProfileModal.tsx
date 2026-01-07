/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import axios from 'axios';
import Icon from '@mdi/react';
import { mdiClose, mdiAlertCircle, mdiCheckCircle } from '@mdi/js';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: any;
  onSave: (data: any) => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, profile, onSave }) => {
  const [formData, setFormData] = useState({
    nama_lengkap: profile?.nama_lengkap || '',
    no_handphone: profile?.no_handphone || '',
    alamat: profile?.alamat || '',
    pendidikan_terakhir: profile?.pendidikan_terakhir || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Update form data ketika profile berubah
  React.useEffect(() => {
    if (profile) {
      setFormData({
        nama_lengkap: profile.nama_lengkap || '',
        no_handphone: profile.no_handphone || '',
        alamat: profile.alamat || '',
        pendidikan_terakhir: profile.pendidikan_terakhir || ''
      });
    }
    setError(null);
    setSuccess(false);
  }, [profile, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      if (!formData.no_handphone.trim()) {
        setError('Nomor handphone wajib diisi');
        setLoading(false);
        return;
      }

      const phoneRegex = /^[0-9]*$/;
      if (!phoneRegex.test(formData.no_handphone)) {
        setError('Nomor handphone hanya boleh mengandung angka');
        setLoading(false);
        return;
      }

      const res = await axios.patch(
        `${import.meta.env.VITE_API_URL}/users/me`,
        formData,
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}`,
          },
          withCredentials: true,
        }
      );

      if (res.data.message === "Profile updated successfully") {
        setSuccess(true);
        onSave(formData); // Update state di parent component
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      console.error("Error updating profile:", err);
      
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.data?.errors) {
        // Handle validation errors from backend
        const validationErrors = err.response.data.errors;
        setError(validationErrors.map((error: any) => error.msg).join(', '));
      } else {
        setError('Gagal memperbarui profil. Silakan coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (error) setError(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Edit Profil</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
            disabled={loading}
          >
            <Icon path={mdiClose} size={0.8} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
              <Icon path={mdiCheckCircle} size={0.8} className="text-green-500 mr-2" />
              <span className="text-green-800 text-sm">Profil berhasil diperbarui!</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
              <Icon path={mdiAlertCircle} size={0.8} className="text-red-500 mr-2" />
              <span className="text-red-800 text-sm">{error}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nama Lengkap *
            </label>
            <input
              type="text"
              name="nama_lengkap"
              value={formData.nama_lengkap}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={profile?.email || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
              disabled
            />
            <p className="text-xs text-gray-500 mt-1">Email tidak dapat diubah</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nomor Telepon *
            </label>
            <input
              type="tel"
              name="no_handphone"
              value={formData.no_handphone}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent"
              placeholder="Contoh: 081234567890"
              required
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">Hanya angka, tanpa spasi atau karakter khusus</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Alamat
            </label>
            <textarea
              name="alamat"
              value={formData.alamat}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent"
              placeholder="Masukkan alamat lengkap"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pendidikan Terakhir
            </label>
            <select
              name="pendidikan_terakhir"
              value={formData.pendidikan_terakhir}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4B3483] focus:border-transparent"
              disabled={loading}
            >
              <option value="">Pilih Pendidikan</option>
              <option value="SD/MI">SD/MI</option>
              <option value="SMP/MTS">SMP/MTS</option>
              <option value="SMA/SMK">SMA/SMK</option>
              <option value="Diploma/Sarjana">Diploma/Sarjana</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50"
              disabled={loading}
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-[#4B3483] text-white rounded-lg hover:bg-[#3A2969] transition-colors duration-200 disabled:opacity-50 flex items-center justify-center"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Menyimpan...
                </>
              ) : (
                'Simpan Perubahan'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;