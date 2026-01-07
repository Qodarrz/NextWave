import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaKey, FaPaperPlane, FaArrowLeft, FaTimesCircle } from "react-icons/fa";
import { motion } from "framer-motion";
import Label from "../component/AdminLayout/components/form/Label";
import { ChevronLeftIcon } from "../component/AdminLayout/icons";

const VerifyOtp = () => {
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const navigate = useNavigate();

    // Ambil data user dari localStorage
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    // Ambil email hanya dari localStorage
    const email = user?.email || "";

    useEffect(() => {
        setCountdown(60);
        const timer = setInterval(() => {
            setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!email) {
            toast.error("Email tidak ditemukan, silakan register ulang");
        }
    }, [email, navigate]);

    const handleOtpChange = (index: number, value: string) => {
        if (!/^[0-9]*$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`);
            if (nextInput) nextInput.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text");
        const otpArray = pastedData.slice(0, 6).split("");

        if (otpArray.every((digit) => /^[0-9]$/.test(digit))) {
            setOtp(otpArray);
            const lastInput = document.getElementById(`otp-${Math.min(otpArray.length - 1, 5)}`);
            if (lastInput) lastInput.focus();
        }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        const otpValue = otp.join("");

        if (otpValue.length !== 6) {
            toast.error("Harap masukkan 6 digit OTP");
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem("token_email");
            if (!token) {
                toast.error("Token tidak ditemukan. Silakan register ulang.");
                return;
            }

            await axios.post(
                `${import.meta.env.VITE_API_URL}/auth/verify`,
                { otp: otpValue },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            toast.success("Akun berhasil diverifikasi!");
            localStorage.removeItem("token_email");
            localStorage.removeItem("user");

            setTimeout(() => {
                navigate("/login");
            }, 2000);
        } catch (error) {
            const errorMessage = axios.isAxiosError(error)
                ? error.response?.data?.message || "Verifikasi gagal. Silakan coba lagi."
                : "Verifikasi gagal. Silakan coba lagi.";
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (countdown > 0) return;
        setResendLoading(true);
        try {
            const token = localStorage.getItem("token_email");
            if (!token) {
                toast.error("Token tidak ditemukan. Silakan register ulang.");
                return;
            }

            await axios.post(
                `${import.meta.env.VITE_API_URL}/auth/resendotp`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );

            toast.success("OTP baru telah dikirim ke email Anda");
            setCountdown(60);
        } catch (error) {
            const errorMessage = axios.isAxiosError(error)
                ? error.response?.data?.message || "Gagal mengirim ulang OTP. Silakan coba lagi."
                : "Gagal mengirim ulang OTP. Silakan coba lagi.";
            toast.error(errorMessage);
        } finally {
            setResendLoading(false);
        }
    };

    const handleCancel = () => {
        localStorage.clear();
        toast.info("Semua data telah dihapus.");
        setTimeout(() => navigate("/register"), 1500);
    };

    return (
        <div className="flex min-h-screen bg-white">
            {/* Left Side - Content */}
            <div className="flex flex-col flex-1 w-full px-10 overflow-y-auto lg:w-1/2 no-scrollbar">
                <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
                    {/* Back Button */}
                    <div className="w-full max-w-md mx-auto mb-10">
                        <Link
                            to="/"
                            className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                        >
                            <ChevronLeftIcon className="size-5" />
                            Back to Home
                        </Link>
                    </div>

                    {/* Main Content */}
                    <div>
                        <div className="mb-5 sm:mb-8">
                            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                                Verifikasi OTP
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Masukkan 6 digit kode verifikasi yang dikirim ke email Anda
                            </p>
                        </div>

                        {/* Email Info */}
                        <div className="p-4 mb-6 text-sm text-gray-700 bg-gray-50 rounded-lg dark:bg-gray-800 dark:text-gray-300">
                            <p className="font-medium">Kode verifikasi telah dikirim ke:</p>
                            <p className="mt-1 font-semibold text-[#4B3483]">{email}</p>
                        </div>

                        {/* OTP Form */}
                        <form onSubmit={handleVerify}>
                            <div className="space-y-5">
                                {/* OTP Input Field */}
                                <div>
                                    <Label>
                                        Kode Verifikasi<span className="text-error-500">*</span>
                                    </Label>
                                    <div className="flex justify-between space-x-2">
                                        {otp.map((digit, index) => (
                                            <input
                                                key={index}
                                                id={`otp-${index}`}
                                                type="text"
                                                inputMode="numeric"
                                                pattern="[0-9]*"
                                                maxLength={1}
                                                value={digit}
                                                onChange={(e) => handleOtpChange(index, e.target.value)}
                                                onKeyDown={(e) => handleKeyDown(index, e)}
                                                onPaste={index === 0 ? handlePaste : undefined}
                                                className="w-12 h-12 text-center text-xl font-semibold rounded-lg border border-gray-300 bg-white text-gray-800 focus:ring-2 focus:ring-[#4B3483] focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                                                autoFocus={index === 0}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Verify Button */}
                                <div>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        disabled={loading}
                                        className="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-white transition rounded-lg bg-[#4B3483] shadow-theme-xs hover:bg-[#562bc3] disabled:opacity-75 disabled:cursor-not-allowed"
                                    >
                                        {loading ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Memverifikasi...
                                            </>
                                        ) : (
                                            "Verifikasi"
                                        )}
                                    </motion.button>
                                </div>

                                {/* Cancel Button */}
                                <div>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="button"
                                        onClick={handleCancel}
                                        className="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-white transition bg-red-600 rounded-lg shadow-theme-xs hover:bg-red-700"
                                    >
                                        <FaTimesCircle className="mr-2" />
                                        Batal & Hapus Data
                                    </motion.button>
                                </div>
                            </div>
                        </form>

                        {/* Resend OTP Section */}
                        <div className="mt-6 text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Tidak menerima kode?
                            </p>
                            <button
                                type="button"
                                onClick={handleResendOtp}
                                disabled={countdown > 0 || resendLoading}
                                className={`mt-2 text-sm font-medium flex items-center justify-center mx-auto ${countdown > 0 || resendLoading
                                    ? 'opacity-50 cursor-not-allowed text-gray-500'
                                    : 'text-[#4B3483] hover:text-[#562bc3] dark:text-brand-400'
                                    }`}
                            >
                                {resendLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Mengirim...
                                    </>
                                ) : (
                                    <>
                                        <FaPaperPlane className="mr-2" />
                                        Kirim ulang OTP {countdown > 0 && `(${countdown}s)`}
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Back to Register */}
                        <div className="mt-5 text-center">
                            <button
                                onClick={() => navigate("/register")}
                                className="inline-flex items-center text-sm font-medium text-[#4B3483] hover:text-[#562bc3] dark:text-brand-400"
                            >
                                <FaArrowLeft className="mr-2" />
                                Kembali ke Register
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Placeholder untuk gambar (opsional) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gray-900">
                <div className="relative w-full h-full overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#4B3483] to-[#6e3fe6] flex items-center justify-center">
                        <div className="text-center text-white p-8">
                            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <FaKey className="text-white text-3xl" />
                            </div>
                            <h2 className="text-3xl font-bold mb-4">Verifikasi Akun</h2>
                            <p className="text-lg text-gray-200 max-w-md">
                                Masukkan kode verifikasi untuk mengamankan akun Anda dan mulai menggunakan platform kami
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                closeOnClick
                pauseOnHover
                draggable
                theme="light"
            />
        </div>
    );
};

export default VerifyOtp;