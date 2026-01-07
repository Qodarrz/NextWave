import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaPaperPlane, FaArrowLeft, FaEnvelope } from "react-icons/fa";
import { motion } from "framer-motion";
import Label from "../component/AdminLayout/components/form/Label";
import { ChevronLeftIcon } from "../component/AdminLayout/icons";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email) {
            toast.error("Harap masukkan email Anda");
            return;
        }

        setLoading(true);
        try {
            await axios.post(
                `${import.meta.env.VITE_API_URL}/auth/forgetpassword`,
                { email }
            );

            toast.success("Tautan reset password telah dikirim ke email Anda");
            
            setTimeout(() => {
                navigate("/login");
            }, 3000);
        } catch (error) {
            const errorMessage = axios.isAxiosError(error)
                ? error.response?.data?.message || "Gagal mengirim tautan reset. Silakan coba lagi."
                : "Gagal mengirim tautan reset. Silakan coba lagi.";
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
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
                                Lupa Password
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Masukkan email Anda untuk menerima tautan reset password
                            </p>
                        </div>

                        {/* Forgot Password Form */}
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-5">
                                {/* Email Field */}
                                <div>
                                    <Label>
                                        Email<span className="text-error-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full px-4 py-3 text-sm border border-gray-300 rounded-lg bg-white text-gray-800 focus:ring-2 focus:ring-[#4B3483] focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white pl-12"
                                            placeholder="Masukkan email Anda"
                                            required
                                        />
                                        <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" />
                                    </div>
                                </div>

                                {/* Submit Button */}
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
                                                Mengirim...
                                            </>
                                        ) : (
                                            <>
                                                <FaPaperPlane className="mr-2" />
                                                Kirim Tautan Reset
                                            </>
                                        )}
                                    </motion.button>
                                </div>
                            </div>
                        </form>

                        {/* Back to Login */}
                        <div className="mt-5 text-center">
                            <button
                                onClick={() => navigate("/login")}
                                className="inline-flex items-center text-sm font-medium text-[#4B3483] hover:text-[#562bc3] dark:text-brand-400"
                            >
                                <FaArrowLeft className="mr-2" />
                                Kembali ke Login
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gray-900">
                <div className="relative w-full h-full overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#4B3483] to-[#6e3fe6] flex items-center justify-center">
                        <div className="text-center text-white p-8">
                            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <FaEnvelope className="text-white text-3xl" />
                            </div>
                            <h2 className="text-3xl font-bold mb-4">Reset Password</h2>
                            <p className="text-lg text-gray-200 max-w-md">
                                Kami akan mengirim tautan reset password ke email Anda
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

export default ForgotPassword;