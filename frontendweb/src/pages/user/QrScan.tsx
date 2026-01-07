import React, { useState, useRef, useEffect } from "react";
import jsQR from "jsqr";

interface ScanResponse {
  success: boolean;
  message: string;
  data?: {
    event_name: string;
    event_date: string;
    scan_time: string;
  };
}

const QRScan: React.FC = () => {
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanData, setScanData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const scanAttemptsRef = useRef<number>(0);

  // Inisialisasi kamera
  const initCamera = async () => {
    try {
      setIsScanning(true);
      setError(null);
      setScanResult(null);
      setScanData(null);
      scanAttemptsRef.current = 0;

      // Stop stream yang mungkin masih aktif
      if (streamRef.current) {
        stopCamera();
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        
        // Tunggu sebentar sebelum mulai scan
        setTimeout(() => {
          startScanLoop();
        }, 1000);
      }
    } catch (err: any) {
      console.error("Error accessing camera:", err);

      if (err.name === "NotAllowedError") {
        setError("Izin akses kamera ditolak. Silakan izinkan akses kamera dan coba lagi.");
      } else if (err.name === "NotFoundError" || err.name === "OverconstrainedError") {
        setError("Kamera tidak ditemukan atau tidak memenuhi persyaratan.");
      } else {
        setError("Tidak dapat mengakses kamera. Pastikan perangkat mendukung dan izin telah diberikan.");
      }

      setIsScanning(false);
    }
  };

  // Stop kamera
  const stopCamera = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsScanning(false);
  };

  // Decode QR dari video dengan improvement
  const decodeQR = (video: HTMLVideoElement): string | null => {
    if (video.videoWidth === 0 || video.videoHeight === 0) return null;

    const canvas = canvasRef.current || document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Set canvas size sesuai video dengan kualitas lebih baik
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw frame video ke canvas dengan kualitas tinggi
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Ambil image data untuk scanning
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    try {
      const code = jsQR(
        imageData.data, 
        imageData.width, 
        imageData.height,
        {
          inversionAttempts: "dontInvert",
        }
      );
      
      return code ? code.data : null;
    } catch (err) {
      console.error("Error decoding QR:", err);
      return null;
    }
  };

  // Loop scanning QR dengan improvement
  const startScanLoop = () => {
    const scan = () => {
      if (!videoRef.current || videoRef.current.readyState !== videoRef.current.HAVE_ENOUGH_DATA) {
        animationRef.current = requestAnimationFrame(scan);
        return;
      }

      try {
        scanAttemptsRef.current++;
        
        // Reset attempts counter setelah 100 frame untuk menghindari memory leak
        if (scanAttemptsRef.current > 100) {
          scanAttemptsRef.current = 1;
        }

        const result = decodeQR(videoRef.current);
        if (result) {
          console.log("QR Code detected:", result);
          setScanResult(result);
          stopCamera();
          sendScanToBackend(result);
        } else {
          // Coba lagi dengan frame berikutnya
          animationRef.current = requestAnimationFrame(scan);
        }
      } catch (err) {
        console.error("Error during QR scanning:", err);
        animationRef.current = requestAnimationFrame(scan);
      }
    };

    animationRef.current = requestAnimationFrame(scan);
  };

  // Debug function untuk testing QR detection
  const testQRDetection = () => {
    if (!videoRef.current) return;
    
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    
    // Simpan screenshot untuk debugging
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        console.log("Debug screenshot:", url);
        // Untuk melihat gambar yang discan, buka url di console
      }
    });
  };

  // Kirim hasil QR ke backend
  const sendScanToBackend = async (qrData: string) => {
    try {
      setIsLoading(true);
      setError(null);

      // Validasi data QR
      if (!qrData.trim()) {
        throw new Error("Data QR tidak valid");
      }

      // Validasi apakah qrData adalah number (ID event)
      const eventId = parseInt(qrData);
      if (isNaN(eventId)) {
        throw new Error("Format QR Code tidak valid");
      }

      const token = localStorage.getItem("token");
      const apiUrl = import.meta.env.VITE_API_URL;

      if (!apiUrl) {
        throw new Error("URL API tidak dikonfigurasi");
      }

      const response = await fetch(`${apiUrl}/absen/scanqr`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { "Authorization": `Bearer ${token}` }),
        },
        body: JSON.stringify({
          qr_data: qrData,
          scan_time: new Date().toISOString()
        }),
      });

      const data: ScanResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Error: ${response.status}`);
      }

      if (data.success) {
        setScanData(data.data);
        alert(data.message || "Absensi berhasil!");
      } else {
        throw new Error(data.message || "Gagal melakukan absensi");
      }

    } catch (err: any) {
      console.error("Error sending QR to backend:", err);
      setError(err.message || "Terjadi kesalahan saat mengirim data");

      if (err.message.includes("tidak valid") || err.message.includes("Gagal")) {
        alert(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Scan lagi
  const handleRescan = () => {
    setScanResult(null);
    setScanData(null);
    setError(null);
    initCamera();
  };

  // Manual input untuk testing
  const handleManualInput = () => {
    const manualData = prompt("Masukkan data QR code secara manual:");
    if (manualData) {
      setScanResult(manualData);
      sendScanToBackend(manualData);
    }
  };

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 pt-20 md:pt-12 md:mt-16 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-[#4B3483] mb-4">
          Pemindai QR Code
        </h1>
        <div className="w-24 h-1 bg-[#4B3483] mx-auto mb-6"></div>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Arahkan kamera ke kode QR untuk absen
        </p>
        
        {/* Debug Info */}
        <div className="mt-4 text-sm text-gray-500">
          <p>Pastikan QR code dalam kondisi baik dan pencahayaan cukup</p>
        </div>
      </div>

      {/* Scanner Section */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <div className="relative aspect-square max-w-2xl mx-auto">
          {!isScanning ? (
            <div className="flex items-center justify-center h-full bg-gray-100 rounded-lg">
              <div className="text-center p-8">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-16 w-16 text-gray-400 mx-auto mb-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                  />
                </svg>
                <p className="text-gray-500 mb-4">Kamera tidak aktif</p>
                <button
                  onClick={initCamera}
                  disabled={isLoading}
                  className="bg-[#4B3483] text-white font-semibold py-2 px-6 rounded-lg hover:bg-[#3a2970] disabled:bg-[#4B3483]/50 transition duration-300 mb-2"
                >
                  {isLoading ? "Memproses..." : "Aktifkan Kamera"}
                </button>
                
                {/* Manual Input Button untuk testing */}
                <button
                  onClick={handleManualInput}
                  className="block mx-auto text-sm text-gray-600 hover:text-gray-800 underline mt-2"
                >
                  Input Manual (Testing)
                </button>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                className="w-full h-full object-cover rounded-lg"
                playsInline
                muted
              />

              {/* Scanner Overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  <div className="border-2 border-white border-dashed w-64 h-64 rounded-lg"></div>
                  <div className="absolute top-0 left-0 w-full h-1 bg-red-500 animate-pulse"></div>
                </div>
              </div>

              {/* Close Button */}
              <div className="absolute top-4 right-4">
                <button
                  onClick={stopCamera}
                  disabled={isLoading}
                  className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 disabled:bg-red-300 transition duration-300"
                >
                  ✕
                </button>
              </div>

              {/* Scanning Indicator */}
              <div className="absolute bottom-4 left-0 right-0 text-center">
                <div className="inline-flex items-center bg-black bg-opacity-50 text-white px-4 py-2 rounded-full">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2"></div>
                  <span>Memindai QR Code... ({scanAttemptsRef.current} attempts)</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Tips Section */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-blue-800 mb-2">Tips untuk scan optimal:</h3>
          <ul className="text-sm text-blue-700 list-disc list-inside space-y-1">
            <li>Pastikan QR code dalam kondisi baik dan tidak rusak</li>
            <li>Jaga jarak optimal (20-50 cm dari kamera)</li>
            <li>Pastikan pencahayaan cukup</li>
            <li>Jaga kamera tetap stabil</li>
          </ul>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Error:</span>
            </div>
            <p className="mt-1">{error}</p>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* Scan Result Section */}
      {(scanResult || scanData) && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Hasil Scan QR Code
          </h2>

          {/* QR Data */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-700 mb-2">Data QR:</h3>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="break-words font-mono">{scanResult}</p>
            </div>
          </div>

          {/* Scan Details */}
          {scanData && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <h3 className="font-medium text-green-800 mb-3">Informasi Absensi:</h3>
              <div className="space-y-2">
                {scanData.event_name && (
                  <p><span className="font-medium">Event:</span> {scanData.event_name}</p>
                )}
                {scanData.event_date && (
                  <p><span className="font-medium">Tanggal:</span> {new Date(scanData.event_date).toLocaleDateString('id-ID')}</p>
                )}
                {scanData.scan_time && (
                  <p><span className="font-medium">Waktu Scan:</span> {new Date(scanData.scan_time).toLocaleString('id-ID')}</p>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 flex-wrap">
            <button
              onClick={handleRescan}
              disabled={isLoading}
              className="bg-indigo-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 transition duration-300"
            >
              {isLoading ? "Memproses..." : "Scan Lagi"}
            </button>

            {scanResult && (
              <button
                onClick={() => navigator.clipboard.writeText(scanResult)}
                className="bg-gray-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-gray-700 transition duration-300"
              >
                Salin Data
              </button>
            )}
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-auto">
            <div className="flex items-center justify-center mb-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
            <p className="text-center text-gray-700">Mengirim data absensi...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default QRScan;