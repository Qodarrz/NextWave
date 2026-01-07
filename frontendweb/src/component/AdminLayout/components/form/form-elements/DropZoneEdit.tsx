import { useState } from "react";
import ComponentCard from "../../common/ComponentCard";
import { useDropzone } from "react-dropzone";

// Props interface
interface DropzoneComponentProps {
  onFileUpload: (file: File | null) => void;
  existingFile?: string | null;
}

const DropzoneComponent: React.FC<DropzoneComponentProps> = ({ onFileUpload, existingFile }) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const onDrop = (acceptedFiles: File[]) => {
    console.log("Files dropped:", acceptedFiles);
    
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setUploadedFile(file);
      onFileUpload(file); // Kirim file ke parent component
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/png": [],
      "image/jpeg": [],
      "image/webp": [],
      "image/svg+xml": [],
    },
    maxFiles: 1, // Hanya izinkan satu file
  });

  // Fungsi untuk menghapus file yang sudah diupload
  const removeFile = () => {
    setUploadedFile(null);
    onFileUpload(null); // Beri tahu parent bahwa file dihapus
  };

  // Fungsi untuk menghapus existing file
  const removeExistingFile = () => {
    onFileUpload(null); // Beri tahu parent bahwa existing file dihapus
  };

  return (
    <ComponentCard title="Flyer Event Image Upload">
      <div className="transition border border-gray-300 border-dashed cursor-pointer dark:hover:border-brand-500 dark:border-gray-700 rounded-xl hover:border-brand-500">
        {uploadedFile ? (
          // Tampilan setelah file baru diupload
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-800 dark:text-white/90">
                File Baru Terupload
              </h4>
              <button
                type="button"
                onClick={removeFile}
                className="text-red-500 hover:text-red-700"
              >
                Hapus
              </button>
            </div>
            
            <div className="flex items-center p-3 bg-gray-100 rounded-md dark:bg-gray-800">
              <div className="flex-shrink-0 mr-3">
                <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-gray-800 truncate dark:text-white">
                  {uploadedFile.name}
                </p>
                <p className="text-xs text-gray-500">
                  {(uploadedFile.size / 1024).toFixed(2)} KB
                </p>
              </div>
            </div>
            
            <button
              type="button"
              onClick={() => document.getElementById('file-input')?.click()}
              className="mt-4 font-medium underline text-theme-sm text-brand-500"
            >
              Ganti File
            </button>
          </div>
        ) : existingFile ? (
          // Tampilan untuk existing file
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-800 dark:text-white/90">
                File Saat Ini
              </h4>
              <button
                type="button"
                onClick={removeExistingFile}
                className="text-red-500 hover:text-red-700"
              >
                Hapus
              </button>
            </div>
            
            <div className="flex flex-col items-center p-3 bg-gray-100 rounded-md dark:bg-gray-800">
              <div className="mb-3">
                <img 
                  src={existingFile} 
                  alt="Existing flyer" 
                  className="max-w-full h-32 object-cover rounded-md"
                  onError={(e) => {
                    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiByeD0iOCIgZmlsbD0iI0ZBRkNGMSIvPgo8cGF0aCBkPSJNNDAgNDZDMzMuMzcyOCA0NiAyOCA0MC42MjcyIDI4IDM0QzI4IDI3LjM3MjggMzMuMzcyOCAyMiA0MCAyMkM0Ni42MjcyIDIyIDUyIDI3LjM3MjggNTIgMzRDNTIgNDAuNjI3MiA0Ni42MjcyIDQ2IDQwIDQ2Wk00MCAyOEMzNC40NzcyIDI4IDMwIDMyLjQ3NzIgMzAgMzhDMzAgNDMuNTIyOCAzNC40NzcyIDQ4IDQwIDQ4QzQ1LjUyMjggNDggNTAgNDMuNTIyOCA1MCAzOEM1MCAzMi40NzcyIDQ1LjUyMjggMjggNDAgMjhaTTI0IDU0QzI0IDUwLjY4NjIgMjYuNjg2Ig==';
                  }}
                />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-800 dark:text-white">
                  Flyer saat ini
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Klik "Ganti File" untuk mengubah flyer
                </p>
              </div>
            </div>
            
            <button
              type="button"
              onClick={() => document.getElementById('file-input')?.click()}
              className="mt-4 font-medium underline text-theme-sm text-brand-500"
            >
              Ganti File
            </button>
          </div>
        ) : (
          // Tampilan dropzone default (belum ada file)
          <form
            {...getRootProps()}
            className={`dropzone rounded-xl border-dashed border-gray-300 p-7 lg:p-10
              ${
                isDragActive
                  ? "border-brand-500 bg-gray-100 dark:bg-gray-800"
                  : "border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900"
              }
            `}
            id="demo-upload"
          >
            {/* Hidden Input */}
            <input {...getInputProps()} id="file-input" />

            <div className="dz-message flex flex-col items-center m-0!">
              {/* Icon Container */}
              <div className="mb-[22px] flex justify-center">
                <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-400">
                  <svg
                    className="fill-current"
                    width="29"
                    height="28"
                    viewBox="0 0 29 28"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M14.5019 3.91699C14.2852 3.91699 14.0899 4.00891 13.953 4.15589L8.57363 9.53186C8.28065 9.82466 8.2805 10.2995 8.5733 10.5925C8.8661 10.8855 9.34097 10.8857 9.63396 10.5929L13.7519 6.47752V18.667C13.7519 19.0812 14.0877 19.417 14.5019 19.417C14.9161 19.417 15.2519 19.0812 15.2519 18.667V6.48234L19.3653 10.5929C19.6583 10.8857 20.1332 10.8855 20.426 10.5925C20.7188 10.2995 20.7186 9.82463 20.4256 9.53184L15.0838 4.19378C14.9463 4.02488 14.7367 3.91699 14.5019 3.91699ZM5.91626 18.667C5.91626 18.2528 5.58047 17.917 5.16626 17.917C4.75205 17.917 4.41626 18.2528 4.41626 18.667V21.8337C4.41626 23.0763 5.42362 24.0837 6.66626 24.0837H22.3339C23.5766 24.0837 24.5839 23.0763 24.5839 21.8337V18.667C24.5839 18.2528 24.2482 17.917 23.8339 17.917C23.4197 17.917 23.0839 18.2528 23.0839 18.667V21.8337C23.0839 22.2479 22.7482 22.5837 22.3339 22.5837H6.66626C6.25205 22.5837 5.91626 22.2479 5.91626 21.8337V18.667Z"
                    />
                  </svg>
                </div>
              </div>

              {/* Text Content */}
              <h4 className="mb-3 font-semibold text-gray-800 text-theme-xl dark:text-white/90">
                {isDragActive ? "Drop Files Here" : "Drag & Drop Files Here"}
              </h4>

              <span className="text-center mb-5 block w-full max-w-[290px] text-sm text-gray-700 dark:text-gray-400">
                Drag and drop your PNG, JPG, WebP, SVG images here or browse
              </span>

              <span className="font-medium underline text-theme-sm text-brand-500">
                Browse File
              </span>
            </div>
          </form>
        )}
      </div>
    </ComponentCard>
  );
};

export default DropzoneComponent;