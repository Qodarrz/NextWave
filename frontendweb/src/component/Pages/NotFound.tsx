import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import gambar from "@/assets/404.svg";

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  // data titik-titik melayang (posisi & ukuran)
  const floatingItems = [
    { size: "w-16 h-16", left: "10%", delay: 0 },
    { size: "w-10 h-10", left: "30%", delay: 1 },
    { size: "w-20 h-20", left: "50%", delay: 2 },
    { size: "w-14 h-14", left: "70%", delay: 3 },
    { size: "w-24 h-24", left: "85%", delay: 4 },
  ];

  return (
    <div className="relative flex flex-col items-center justify-center h-screen text-center overflow-hidden bg-white">
      {/* Background animasi partikel melayang */}
      <div className="absolute inset-0 overflow-hidden">
        {floatingItems.map((item, i) => (
          <motion.div
            key={i}
            className={`absolute ${item.size} bg-[#4B3483]/60 rounded-full`}

            style={{ left: item.left, bottom: -40 }}
            animate={{
              y: [0, -900],
              opacity: [0, 0.8, 0],
              scale: [1, 1.1, 1],
            }}

            transition={{
              duration: 12,
              repeat: Infinity,
              delay: item.delay * 2,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Konten utama */}
      <div className="relative z-10 flex flex-col items-center">
        <motion.img
          src={gambar}
          alt="404 Illustration"
          className="h-32 md:h-64 mb-6 mt-16 drop-shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        />

        <motion.h1
          className="text-2xl md:text-4xl text-[#4B3483] font-bold mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          Oops! Page Not Found
        </motion.h1>

        <motion.p
          className="text-[#4B3483] text-sm md:text-lg max-w-md mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2 }}
        >
          The page you are looking for might have been removed, renamed, or is
          temporarily unavailable.
        </motion.p>

        <motion.button
          onClick={() => navigate("/")}
          className="bg-[#4B3483] text-white px-6 py-3 rounded-md text-base font-medium shadow-md hover:bg-[#3A2970] hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Go to Homepage
        </motion.button>
      </div>
    </div>
  );
};

export default NotFoundPage;
