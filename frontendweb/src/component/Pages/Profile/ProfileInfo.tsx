/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import Icon from '@mdi/react';
import { mdiAccount, mdiEmail, mdiPhone, mdiMapMarker, mdiSchool, mdiCalendarMonth, mdiPencil, mdiEye } from '@mdi/js';

interface ProfileInfoProps {
  profile: any;
  loading: boolean;
  onEditProfile: () => void;
  onViewCertificates: () => void;
}

const ProfileInfo: React.FC<ProfileInfoProps> = ({ profile, loading, onEditProfile, onViewCertificates }) => {
  const SkeletonProfileInfo = () => (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div key={item} className="flex items-center border-b border-gray-100 pb-3">
          <div className="bg-gray-300 p-2 rounded-full mr-3 animate-pulse">
            <div className="w-6 h-6"></div>
          </div>
          <div className="flex-1">
            <div className="bg-gray-300 h-4 w-32 rounded-full animate-pulse mb-2"></div>
            <div className="bg-gray-200 h-4 w-48 rounded-full animate-pulse"></div>
          </div>
        </div>
      ))}
    </div>
  );

  if (loading) {
    return <SkeletonProfileInfo />;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Informasi Pribadi</h2>
      
      <div className="space-y-4">
        <div className="flex items-center border-b border-gray-100 pb-3 transition-colors duration-200 hover:bg-purple-25 -mx-3 px-3 rounded-lg">
          <div className="bg-[#4B3483] bg-opacity-10 p-2 rounded-full mr-3">
            <Icon path={mdiAccount} size={0.8} className="text-white" />
          </div>
          <div className="flex-1">
            <span className="font-semibold text-gray-700 block">Nama Lengkap</span>
            <span className="text-gray-900">{profile?.nama_lengkap}</span>
          </div>
        </div>
        
        <div className="flex items-center border-b border-gray-100 pb-3 transition-colors duration-200 hover:bg-purple-25 -mx-3 px-3 rounded-lg">
          <div className="bg-[#4B3483] bg-opacity-10 p-2 rounded-full mr-3">
            <Icon path={mdiEmail} size={0.8} className="text-white" />
          </div>
          <div className="flex-1">
            <span className="font-semibold text-gray-700 block">Email</span>
            <span className="text-gray-900">{profile?.email}</span>
          </div>
        </div>
        
        <div className="flex items-center border-b border-gray-100 pb-3 transition-colors duration-200 hover:bg-purple-25 -mx-3 px-3 rounded-lg">
          <div className="bg-[#4B3483] bg-opacity-10 p-2 rounded-full mr-3">
            <Icon path={mdiPhone} size={0.8} className="text-white" />
          </div>
          <div className="flex-1">
            <span className="font-semibold text-gray-700 block">Nomor Telepon</span>
            <span className="text-gray-900">{profile?.no_handphone || "Tidak tersedia"}</span>
          </div>
        </div>
        
        <div className="flex items-center border-b border-gray-100 pb-3 transition-colors duration-200 hover:bg-purple-25 -mx-3 px-3 rounded-lg">
          <div className="bg-[#4B3483] bg-opacity-10 p-2 rounded-full mr-3">
            <Icon path={mdiMapMarker} size={0.8} className="text-white" />
          </div>
          <div className="flex-1">
            <span className="font-semibold text-gray-700 block">Alamat</span>
            <span className="text-gray-900">{profile?.alamat || "Tidak tersedia"}</span>
          </div>
        </div>
        
        <div className="flex items-center border-b border-gray-100 pb-3 transition-colors duration-200 hover:bg-purple-25 -mx-3 px-3 rounded-lg">
          <div className="bg-[#4B3483] bg-opacity-10 p-2 rounded-full mr-3">
            <Icon path={mdiSchool} size={0.8} className="text-white" />
          </div>
          <div className="flex-1">
            <span className="font-semibold text-gray-700 block">Pendidikan Terakhir</span>
            <span className="text-gray-900">{profile?.pendidikan_terakhir || "Tidak tersedia"}</span>
          </div>
        </div>
        
        <div className="flex items-center border-b border-gray-100 pb-3 transition-colors duration-200 hover:bg-purple-25 -mx-3 px-3 rounded-lg">
          <div className="bg-[#4B3483] bg-opacity-10 p-2 rounded-full mr-3">
            <Icon path={mdiCalendarMonth} size={0.8} className="text-white" />
          </div>
          <div className="flex-1">
            <span className="font-semibold text-gray-700 block">Bergabung Sejak</span>
            <span className="text-gray-900">
              {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              }) : "Tidak tersedia"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-4">
        <button 
          onClick={onEditProfile}
          className="px-5 py-2.5 bg-[#4B3483] text-white rounded-lg hover:bg-[#3A2969] transition-all duration-200 flex items-center shadow-md hover:shadow-lg transform hover:scale-105"
        >
          <Icon path={mdiPencil} size={0.8} className="mr-2" />
          Edit Profil
        </button>
        
        <button 
          onClick={onViewCertificates}
          className="px-5 py-2.5 bg-white border border-[#4B3483] text-[#4B3483] rounded-lg hover:bg-purple-50 transition-all duration-200 flex items-center shadow-md hover:shadow-lg transform hover:scale-105"
        >
          <Icon path={mdiEye} size={0.8} className="mr-2" />
          Lihat Sertifikat
        </button>
      </div>
    </div>
  );
};

export default ProfileInfo;