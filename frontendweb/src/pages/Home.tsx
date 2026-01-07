import { useState, useEffect } from 'react';
import { useLocation } from "react-router-dom";

import { FaCalendarAlt, FaCertificate, FaUsers, FaFileExport, FaChartLine, FaMobileAlt } from 'react-icons/fa';
import HeroSection from '../component/Pages/Home/HeroSection';
import StatsSection from '../component/Pages/Home/StatsSection.js';
import AboutSection from '../component/Pages/Home/AboutSection.js';
import FeatureHighlightSection from '../component/Pages/Home/FeatureHighlightSection.js';
import TestimonialsSection from '../component/Pages/Home/TestimonialsSection.js';
import FAQSection from '../component/Pages/Home/FAQSection.js';
import CTASection from '../component/Pages/Home/CTASection.js';
import ToTop from '../component/Pages/ToTop.js';
import ChatBot from '../component/Pages/Home/ChatBot.js';

export default function Home() {
  const [, setIsVisible] = useState(false);
  const { hash } = useLocation(); // ✅ Taruh di luar useEffect

  // 🔹 Fade-in animation handler
  useEffect(() => {
    setIsVisible(true);

    const handleScroll = () => {
      const elements = document.querySelectorAll('.fade-in');
      elements.forEach(el => {
        const elementTop = el.getBoundingClientRect().top;
        const elementVisible = 150;
        if (elementTop < window.innerHeight - elementVisible) {
          el.classList.add('active');
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // initial check

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 🔹 Hash scroll handler (ini yang bikin klik footer langsung ke section)
  useEffect(() => {
    if (hash) {
      // Tunggu render section selesai dulu
      setTimeout(() => {
        const section = document.querySelector(hash);
        if (section) {
          section.scrollIntoView({ behavior: "smooth" });
        }
      }, 300);
    }
  }, [hash]);
  const features = [
    {
      icon: <FaCalendarAlt className="h-6 w-6" />,
      title: "Publikasi Event",
      description: "Buat dan publikasikan event dengan informasi lengkap seperti judul, tanggal, lokasi, flyer, dan deskripsi."
    },
    {
      icon: <FaUsers className="h-6 w-6" />,
      title: "Pendaftaran Peserta",
      description: "Sistem pendaftaran yang mudah dengan akun terpusat dan token kehadiran untuk setiap peserta."
    },
    {
      icon: <FaCertificate className="h-6 w-6" />,
      title: "Sertifikat Digital",
      description: "Generate dan distribusi sertifikat digital secara otomatis untuk peserta yang telah mengikuti event."
    },
    {
      icon: <FaFileExport className="h-6 w-6" />,
      title: "Dashboard & Ekspor Data",
      description: "Dashboard admin dengan statistik, rekap peserta, dan fitur ekspor data untuk analisis lebih lanjut."
    },
    {
      icon: <FaChartLine className="h-6 w-6" />,
      title: "Analitik Real-time",
      description: "Pantau performa event dengan data real-time dan laporan yang dapat disesuaikan dengan kebutuhan Anda."
    },
    {
      icon: <FaMobileAlt className="h-6 w-6" />,
      title: "Responsif Mobile",
      description: "Akses platform dari perangkat apa pun dengan antarmuka yang dioptimalkan untuk desktop dan mobile."
    }
  ];

  const testimonials = [
    {
      name: "Diana Putri",
      role: "Event Organizer",
      image: "https://randomuser.me/api/portraits/women/32.jpg",
      content: "NeoWest sangat memudahkan kami dalam mengelola event dari awal hingga akhir. Fitur token kehadiran dan sertifikat otomatis sangat membantu!"
    },
    {
      name: "Budi Santoso",
      role: "Admin Universitas",
      image: "https://randomuser.me/api/portraits/men/54.jpg",
      content: "Dashboard yang lengkap dengan grafik statistik memudahkan kami melakukan evaluasi event. Fitur ekspor data juga sangat berguna untuk reporting."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },
    {
      name: "Rina Wijaya",
      role: "Peserta Event",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
      content: "Sangat mudah mendaftar event dan mengakses sertifikat. Riwayat kegiatan yang tersimpan rapi membantu saya melacak event yang pernah diikuti."
    },


  ];

  const stats = [
    { value: "500+", label: "Event Terselenggara" },
    { value: "50K+", label: "Pengguna Terdaftar" },
    { value: "98%", label: "Kepuasan Pengguna" },
    { value: "24/7", label: "Dukungan Pelanggan" }
  ];

  return (
    <div className="bg-white">
      <HeroSection />
      <StatsSection stats={stats} />
      <AboutSection features={features} />
      <FeatureHighlightSection />
      <TestimonialsSection testimonials={testimonials} />
      <FAQSection />
      <ChatBot />
      <CTASection />
      <ToTop />

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 1s ease-out forwards;
        }
        .fade-in {
          opacity: 0;
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }
        .fade-in.active {
          opacity: 1;
        }
      `}</style>
    </div>
  );
}