import React from 'react';
import Icon from '@mdi/react';
import { mdiTicket, mdiCertificate } from '@mdi/js';

interface EventActionButtonsProps {
  isEventEnded: boolean;
  isUserLoggedIn: boolean;
  userRegistrationStatus: any;
  isRegistering: boolean;
  isClaiming: boolean;
  onRegister: () => void;
  onClaimCertificate: () => void;
  onLoginRedirect: () => void;
  hasCertificate: boolean;
}

const EventActionButtons: React.FC<EventActionButtonsProps> = ({
  isEventEnded,
  isUserLoggedIn,
  userRegistrationStatus,
  isRegistering,
  isClaiming,
  onRegister,
  onClaimCertificate,
  onLoginRedirect,
  hasCertificate
}) => {
  const renderMainActionButton = () => {
    if (isEventEnded) {
      if (hasCertificate) {
        return (
          <button
            onClick={onClaimCertificate}
            disabled={isClaiming || !userRegistrationStatus?.isRegistered || userRegistrationStatus?.attendanceStatus !== 'present'}
            className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-400 text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl disabled:shadow-none transform hover:-translate-y-0.5 disabled:transform-none"
          >
            {isClaiming ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                <span>Memproses...</span>
              </div>
            ) : (
              <>
                <Icon path={mdiCertificate} size={0.8} className="mr-2" />
                Klaim Sertifikat
              </>
            )}
          </button>
        );
      } else {
        return (
          <button className="flex-1 border-2 border-gray-400 text-gray-400 font-medium py-3 px-6 rounded-xl cursor-not-allowed shadow-sm">
            Event Selesai
          </button>
        );
      }
    }

    if (userRegistrationStatus?.isRegistered) {
      return (
        <button
          disabled
          className="flex-1 bg-gradient-to-r from-green-400 to-green-500 text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg cursor-not-allowed"
        >
          ✅ Sudah Terdaftar
        </button>
      );
    }

    if (!isUserLoggedIn) {
      return (
        <button
          onClick={onLoginRedirect}
          className="flex-1 bg-gray-400 hover:bg-gray-600 text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 cursor-pointer"
        >
          <Icon path={mdiTicket} size={0.8} className="mr-2" />
          Login untuk Mendaftar
        </button>
      );
    }

    return (
      <button
        onClick={onRegister}
        disabled={isRegistering}
        className="flex-1 bg-gradient-to-r from-[#4B3483] to-[#6B46C1] hover:from-[#5A3D95] hover:to-[#7C5BC2] disabled:from-purple-400 disabled:to-purple-400 text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl disabled:shadow-none transform hover:-translate-y-0.5 disabled:transform-none"
      >
        {isRegistering ? (
          <div className="flex items-center">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
            <span>Mendaftarkan...</span>
          </div>
        ) : (
          <>
            <Icon path={mdiTicket} size={0.8} className="mr-2" />
            Daftar Sekarang
          </>
        )}
      </button>
    );
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      {renderMainActionButton()}
      <button className="flex-1 border-2 border-[#4B3483] text-[#4B3483] hover:bg-purple-50 font-medium py-3 px-6 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md">
        Simpan untuk Nanti
      </button>
    </div>
  );
};

export default EventActionButtons;