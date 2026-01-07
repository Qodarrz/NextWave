/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import axios from "axios";
import Icon from '@mdi/react';
import { mdiAccount, mdiCertificate } from '@mdi/js';

// Import komponen yang sudah dipisah
import ProfileHeader from '../../component/Pages/Profile/ProfileHeader';
import StatsCards from '../../component/Pages/Profile/StatsCards';
import ProfileInfo from '../../component/Pages/Profile/ProfileInfo';
import Certificates from '../../component/Pages/Profile/Certificates';
import EditProfileModal from '../../component/Pages/Profile/EditProfileModal';

interface UserProfile {
  email: string;
  nama_lengkap: string;
  avatar?: string;
  no_handphone: string;
  alamat: string;
  pendidikan_terakhir: string;
  status_akun: string;
  created_at?: string;
  role?: string;
  completedCourses?: number;
  certificates?: number;
}

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"profile" | "certificates">("profile");
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Simulasi loading untuk demo skeleton
        await new Promise(resolve => setTimeout(resolve, 1500));

        const res = await axios.get(`${import.meta.env.VITE_API_URL}/users/me`, {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}`,
          },
          withCredentials: true,
        });
        setProfile(res.data);
      } catch (err) {
        setError("Gagal memuat data profil");
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleEditProfile = () => {
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = async (data: any) => {
    try {
      // Update state lokal dengan data yang baru
      setProfile(prev => prev ? { ...prev, ...data } : null);

      // Optional: Tampilkan toast atau notifikasi sukses
      console.log("Profil berhasil diperbarui");

    } catch (err) {
      console.error("Error updating profile:", err);
      // Error handling sudah dilakukan di modal
    }
  };

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="max-w-md w-full bg-red-50 shadow-md rounded-xl p-6 mx-4 border border-red-200">
          <h1 className="text-2xl font-bold mb-4 text-center text-red-800">Error</h1>
          <p className="text-center text-red-600">{error}</p>
          <button
            className="mt-4 w-full py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition transform hover:scale-105 duration-200"
            onClick={() => window.location.reload()}
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pt-20 md:pt-24">
      {/* Header Profil */}
      <ProfileHeader profile={profile} loading={loading} />

      {/* Stats Cards */}
      <StatsCards profile={profile} loading={loading} />

      {/* Tab Content */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8 border border-gray-100 transform transition-transform duration-300 hover:shadow-lg">
        <div className="flex border-b">
          <button
            className={`py-4 px-6 font-medium flex items-center transition-all duration-200 ${activeTab === "profile"
                ? "text-[#4B3483] border-b-2 border-[#4B3483] bg-purple-50"
                : "text-gray-600 hover:text-[#4B3483] hover:bg-purple-25"
              }`}
            onClick={() => setActiveTab("profile")}
          >
            <Icon path={mdiAccount} size={0.8} className="mr-2" />
            Profil
          </button>
          <button
            className={`py-4 px-6 font-medium flex items-center transition-all duration-200 ${activeTab === "certificates"
                ? "text-[#4B3483] border-b-2 border-[#4B3483] bg-purple-50"
                : "text-gray-600 hover:text-[#4B3483] hover:bg-purple-25"
              }`}
            onClick={() => setActiveTab("certificates")}
          >
            <Icon path={mdiCertificate} size={0.8} className="mr-2" />
            Sertifikat
          </button>
        </div>

        <div className="p-6">
          {activeTab === "profile" && (
            <ProfileInfo
              profile={profile}
              loading={loading}
              onEditProfile={handleEditProfile}
              onViewCertificates={() => setActiveTab("certificates")}
            />
          )}

          {activeTab === "certificates" && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Sertifikat Saya</h2>
              <Certificates profile={profile} loading={loading} />
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        profile={profile}
        onSave={handleSaveProfile}
      />
    </div>
  );
};

export default Profile;