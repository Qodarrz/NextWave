import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from "framer-motion";
import Label from "../component/AdminLayout/components/form/Label";
import Input from "../component/AdminLayout/components/form/input/InputField";
import Checkbox from "../component/AdminLayout/components/form/input/Checkbox";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "../component/AdminLayout/icons";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const REDIRECT_URI = import.meta.env.VITE_GOOGLE_REDIRECT_URI; // ex: http://localhost:5173/auth/google/callback

const handleGoogleLogin = () => {
    const url =
        "https://accounts.google.com/o/oauth2/v2/auth?" +
        new URLSearchParams({
            client_id: GOOGLE_CLIENT_ID,
            redirect_uri: REDIRECT_URI,
            response_type: "code",
            scope: "openid email profile",
            access_type: "offline",
            prompt: "consent", // dapet refresh token
        });

    window.location.href = url;
};


const Register = () => {
    const [formData, setFormData] = useState({
        nama_lengkap: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isChecked, setIsChecked] = useState(false);
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();

    // Image slider data
    // Image slider data
    const slides = [
        {
            id: 1,
            image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80",
            title: "Welcome to NeoWest Event",
            description: "Bergabunglah dengan para profesional dan inovator di acara inspiratif kami"
        },
        {
            id: 2,
            image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1600&q=80",
            title: "Secure & Reliable Networking",
            description: "Bangun koneksi yang kuat dan terpercaya di lingkungan yang aman"
        },
        {
            id: 3,
            image: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1600&q=80",
            title: "Easy to Engage",
            description: "Antarmuka ramah pengguna untuk pengalaman acara yang lebih menyenangkan"
        },
        {
            id: 4,
            image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1600&q=80",
            title: "24/7 Event Support",
            description: "Tim kami siap membantu Anda sebelum, selama, dan setelah acara berlangsung"
        }
    ];


    // Auto slide effect
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000); // Change slide every 5 seconds

        return () => clearInterval(interval);
    }, [slides.length]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const validateForm = () => {
        const { nama_lengkap, email, password, confirmPassword } = formData;

        if (!nama_lengkap) {
            toast.error("Name is required");
            return false;
        }

        if (!email) {
            toast.error("Email is required");
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            toast.error("Please enter a valid email address");
            return false;
        }

        if (!password) {
            toast.error("Password is required");
            return false;
        }

        if (password.length < 8) {
            toast.error("Password must be at least 8 characters");
            return false;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return false;
        }

        if (!isChecked) {
            toast.error("Please agree to the Terms and Conditions");
            return false;
        }

        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, formData);
            // Simpan token dan data user ke localStorage
            localStorage.setItem("token_email", res.data.token);
            localStorage.setItem("user", JSON.stringify(res.data.user));

            toast.success("Registration successful! Redirecting to OTP verification...");
            setTimeout(() => {
                // Kirim email melalui state navigation
                navigate("/verifyotp", { state: { email: formData.email } });
            }, 2000);
        } catch (error) {
            const errorMessage = axios.isAxiosError(error)
                ? error.response?.data?.message || "Registration failed. Please try again."
                : "Registration failed. Please try again.";
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const goToSlide = (index: number) => {
        setCurrentSlide(index);
    };

    const goToNextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
    };

    const goToPrevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };

    return (
        <div className="flex min-h-screen bg-white">
            {/* Left Side - Image Slider */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gray-900">
                <div className="relative w-full h-full overflow-hidden">
                    {/* Slides Container */}
                    <div className="relative w-full h-full">
                        {slides.map((slide, index) => (
                            <motion.div
                                key={slide.id}
                                className={`absolute inset-0 w-full h-full ${index === currentSlide ? "z-10" : "z-0"}`}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: index === currentSlide ? 1 : 0 }}
                                transition={{ duration: 1 }}
                            >
                                {/* Background Image */}
                                <div className="relative w-full h-full">
                                    <img
                                        src={slide.image}
                                        alt={slide.title}
                                        className="object-cover w-full h-full"
                                    />

                                    {/* Gradient Overlay - Dari bawah ke atas */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                                    {/* Content */}
                                    <div className="absolute bottom-10 left-0 right-0 p-8 text-white">
                                        <div className="max-w-lg mx-auto text-center">
                                            <motion.h2
                                                className="text-3xl font-bold mb-4"
                                                initial={{ y: 20, opacity: 0 }}
                                                animate={{
                                                    y: index === currentSlide ? 0 : 20,
                                                    opacity: index === currentSlide ? 1 : 0,
                                                }}
                                                transition={{ delay: 0.3, duration: 0.5 }}
                                            >
                                                {slide.title}
                                            </motion.h2>
                                            <motion.p
                                                className="text-lg text-gray-200"
                                                initial={{ y: 20, opacity: 0 }}
                                                animate={{
                                                    y: index === currentSlide ? 0 : 20,
                                                    opacity: index === currentSlide ? 1 : 0,
                                                }}
                                                transition={{ delay: 0.5, duration: 0.5 }}
                                            >
                                                {slide.description}
                                            </motion.p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Navigation Arrows */}
                    <button
                        onClick={goToPrevSlide}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-all duration-300 z-20"
                        aria-label="Previous slide"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 19l-7-7 7-7"
                            />
                        </svg>
                    </button>
                    <button
                        onClick={goToNextSlide}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-all duration-300 z-20"
                        aria-label="Next slide"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                            />
                        </svg>
                    </button>

                    {/* Dots Indicator */}
                    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
                        {slides.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => goToSlide(index)}
                                className={`w-3 h-3 rounded-full transition-all duration-300 ${index === currentSlide
                                    ? "bg-white scale-110"
                                    : "bg-white/50 hover:bg-white/80"
                                    }`}
                                aria-label={`Go to slide ${index + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex flex-col flex-1 w-full px-10 overflow-y-auto lg:w-1/2 no-scrollbar">
                <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
                    <div className="w-full max-w-md mx-auto pt-10 mb-10">
                        <Link
                            to="/"
                            className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                        >
                            <ChevronLeftIcon className="size-5" />
                            Back to Home
                        </Link>
                    </div>
                    <div>
                        <div className="mb-5 sm:mb-8">
                            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                                Sign Up
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Enter your information to create an account!
                            </p>
                        </div>

                        {/* Registration Form */}
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-5">
                                {/* Name Field */}
                                <div>
                                    <Label>
                                        Full Name<span className="text-error-500">*</span>
                                    </Label>
                                    <Input
                                        type="text"
                                        id="nama_lengkap"
                                        name="nama_lengkap"
                                        placeholder="Enter your full name"
                                        value={formData.nama_lengkap}
                                        onChange={handleChange}
                                    />
                                </div>

                                {/* Email Field */}
                                <div>
                                    <Label>
                                        Email<span className="text-error-500">*</span>
                                    </Label>
                                    <Input
                                        type="email"
                                        id="email"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={handleChange}
                                    />
                                </div>

                                {/* Password Field */}
                                <div>
                                    <Label>
                                        Password<span className="text-error-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            placeholder="Enter your password"
                                            type={showPassword ? "text" : "password"}
                                            id="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                        />
                                        <span
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                                        >
                                            {showPassword ? (
                                                <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                                            ) : (
                                                <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* Confirm Password Field */}
                                <div>
                                    <Label>
                                        Confirm Password<span className="text-error-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            placeholder="Confirm your password"
                                            type={showConfirmPassword ? "text" : "password"}
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                        />
                                        <span
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                                        >
                                            {showConfirmPassword ? (
                                                <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                                            ) : (
                                                <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* Checkbox */}
                                <div className="flex items-start gap-3">
                                    <Checkbox
                                        className="w-5 h-5"
                                        checked={isChecked}
                                        onChange={setIsChecked}
                                    />
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        By creating an account means you agree to the{" "}
                                        <span className="text-[#4B3483] dark:text-white/90">
                                            Terms and Conditions,
                                        </span>{" "}
                                        and our{" "}
                                        <span className="text-[#4B3483] dark:text-white">
                                            Privacy Policy
                                        </span>
                                    </p>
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
                                                Registering...
                                            </>
                                        ) : (
                                            "Sign Up"
                                        )}
                                    </motion.button>
                                </div>
                            </div>
                        </form>

                        {/* Login Link */}
                        <div className="mt-5">
                            <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                                Already have an account? {""}
                                <Link
                                    to="/login"
                                    className="text-[#4B3483] hover:text-[#562bc3] dark:text-brand-400"
                                >
                                    Sign In
                                </Link>
                            </p>
                        </div>

                        {/* Divider */}
                        <div className="relative py-3 sm:py-5">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-200 dark:border-gray-800"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="p-2 text-gray-400 bg-white dark:bg-gray-900 sm:px-5 sm:py-2">
                                    Or
                                </span>
                            </div>
                        </div>

                        {/* Social Sign Up Buttons */}
                        <div className="grid grid-cols-1 gap-3 mb-6">
                            {/* Google Sign Up Button */}
                            <button onClick={handleGoogleLogin} className="inline-flex items-center justify-center gap-3 py-3 text-sm font-normal text-gray-700 transition-colors bg-gray-100 rounded-lg px-7 hover:bg-gray-200 hover:text-gray-800 dark:bg-white/5 dark:text-white/90 dark:hover:bg-white/10">
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M18.7511 10.1944C18.7511 9.47495 18.6915 8.94995 18.5626 8.40552H10.1797V11.6527H15.1003C15.0011 12.4597 14.4654 13.675 13.2749 14.4916L13.2582 14.6003L15.9087 16.6126L16.0924 16.6305C17.7788 15.1041 18.7511 12.8583 18.7511 10.1944Z"
                                        fill="#4285F4"
                                    />
                                    <path
                                        d="M10.1788 18.75C12.5895 18.75 14.6133 17.9722 16.0915 16.6305L13.274 14.4916C12.5201 15.0068 11.5081 15.3666 10.1788 15.3666C7.81773 15.3666 5.81379 13.8402 5.09944 11.7305L4.99473 11.7392L2.23868 13.8295L2.20264 13.9277C3.67087 16.786 6.68674 18.75 10.1788 18.75Z"
                                        fill="#34A853"
                                    />
                                    <path
                                        d="M5.10014 11.7305C4.91165 11.186 4.80257 10.6027 4.80257 9.99992C4.80257 9.3971 4.91165 8.81379 5.09022 8.26935L5.08523 8.1534L2.29464 6.02954L2.20333 6.0721C1.5982 7.25823 1.25098 8.5902 1.25098 9.99992C1.25098 11.4096 1.5982 12.7415 2.20333 13.9277L5.10014 11.7305Z"
                                        fill="#FBBC05"
                                    />
                                    <path
                                        d="M10.1789 4.63331C11.8554 4.63331 12.9864 5.34303 13.6312 5.93612L16.1511 3.525C14.6035 2.11528 12.5895 1.25 10.1789 1.25C6.68676 1.25 3.67088 3.21387 2.20264 6.07218L5.08953 8.26943C5.81381 6.15972 7.81776 4.63331 10.1789 4.63331Z"
                                        fill="#EB4335"
                                    />
                                </svg>
                                Sign up with Google
                            </button>

                         
                        </div>
                    </div>
                </div>
            </div>

            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
                toastClassName="rounded-lg shadow-lg"
            />
        </div>
    );
};

export default Register;