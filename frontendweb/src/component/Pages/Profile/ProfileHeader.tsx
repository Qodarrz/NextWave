/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import Icon from '@mdi/react';
import { mdiCheckCircle } from '@mdi/js';

interface ProfileHeaderProps {
  profile: any;
  loading: boolean;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({ profile, loading }) => {
  const SkeletonAvatar = () => (
    <div className="h-32 w-32 rounded-full bg-gray-300 animate-pulse mb-4 md:mb-0 md:mr-6 overflow-hidden shadow-lg ring-4 ring-purple-300 ring-opacity-30"></div>
  );

  return (
    <div className="bg-gradient-to-r from-[#4B3483] to-[#6A36FF] rounded-2xl shadow-lg overflow-hidden mb-8 relative transform transition-transform duration-300 hover:shadow-xl">
      <div className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 bg-purple-500 rounded-full opacity-20"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 -ml-12 -mb-12 bg-indigo-400 rounded-full opacity-30"></div>
      
      <div className="p-6 md:p-8 text-white relative z-10">
        <div className="flex flex-col md:flex-row items-center">
          {loading ? (
            <SkeletonAvatar />
          ) : (
            <div className="h-32 w-32 rounded-full bg-white flex items-center justify-center mb-4 md:mb-0 md:mr-6 overflow-hidden shadow-lg ring-4 ring-purple-300 ring-opacity-50 transform transition-transform duration-300 hover:scale-105">
              {profile?.avatar ? (
                <img src={profile.avatar} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <span className="text-4xl text-[#4B3483] font-bold">
                  {profile?.nama_lengkap?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          )}
          
          <div className="text-center md:text-left flex-1">
            {loading ? (
              <div className="space-y-3">
                <div className="bg-white bg-opacity-30 h-8 w-48 rounded-full animate-pulse mx-auto md:mx-0"></div>
                <div className="bg-white bg-opacity-20 h-5 w-64 rounded-full animate-pulse mx-auto md:mx-0"></div>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  <div className="bg-white bg-opacity-20 h-6 w-24 rounded-full animate-pulse"></div>
                  <div className="bg-white bg-opacity-20 h-6 w-20 rounded-full animate-pulse"></div>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl md:text-3xl font-bold">{profile?.nama_lengkap}</h1>
                <p className="text-purple-100 mt-1 opacity-90">{profile?.email}</p>
                <div className="mt-2 flex flex-wrap gap-2 justify-center md:justify-start">
                  <div className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm text-[#4B3483] flex items-center backdrop-blur-sm">
                    <Icon path={mdiCheckCircle} size={0.6} className="mr-1" />
                    {profile?.status_akun || "Aktif"}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;