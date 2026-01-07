import React, { useEffect } from "react";
import Icon from "@mdi/react";
import { mdiClose } from "@mdi/js";
import { showSuccess, showError } from "../../../helper/Succes";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  eventTitle: string;
  isLoading: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  eventTitle,
  isLoading,
}) => {
  // ESC untuk close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  // ✅ handler confirm dengan notifikasi
  const handleConfirm = async () => {
    try {
      await onConfirm();
      showSuccess("Pendaftaran berhasil!");
      onClose();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      showError("Pendaftaran gagal, coba lagi.");
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-opacity-30"
          onClick={isLoading ? undefined : onClose}
        />

        {/* Modal */}
        <div className="relative bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden border border-gray-200 transform transition-all duration-300 scale-95 opacity-0 animate-modal-in">
          {/* Header */}
          <div className="flex justify-between items-center p-5 bg-indigo-700">
            <h3 className="text-lg font-semibold text-white">
              Konfirmasi Pendaftaran
            </h3>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
              disabled={isLoading}
            >
              <Icon path={mdiClose} size={1} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-gray-700 mb-1 text-center">
              Apakah Anda yakin ingin mendaftar untuk event
            </p>
            <p className="text-gray-900 font-semibold text-center text-lg mb-4">
              "{eventTitle}"?
            </p>
            <div className="flex justify-center mb-2">
              <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center animate-pulse">
                <svg
                  className="w-6 h-6 text-indigo-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 p-5 bg-gray-50">
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-gray-700 border border-gray-300 rounded-full hover:bg-gray-100 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              Batal
            </button>
            <button
              onClick={handleConfirm}
              className="px-5 py-2.5 bg-indigo-700 text-white rounded-full hover:bg-indigo-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Mendaftar...
                </>
              ) : (
                "Ya, Daftar"
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Inline CSS */}
      <style>{`
        @keyframes modalIn {
          0% {
            transform: scale(0.95);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-modal-in {
          animation: modalIn 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
};

export default ConfirmationModal;
