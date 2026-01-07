import { Link } from 'react-scroll';
import { FiArrowUpRight } from 'react-icons/fi';
import { FaArrowRight } from 'react-icons/fa';
import DropText from '../DropText';
import Silk from '../HeroFramer';
import { motion } from "framer-motion";


const handleAnimationComplete = () => {
  console.log('Animation completed!');
};

export default function HeroSection() {
  return (
    <section className="bg-black relative h-screen w-full overflow-hidden">
      {/* Background Animation */}
      <div className="absolute inset-0 z-0">
        <Silk
          speed={5}
          scale={1}
          color="#4B3483"
          noiseIntensity={1.5}
          rotation={0}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 pt-20 h-full flex items-center">
        <header className="container mx-auto px-10 md:px-30 grid md:grid-cols-2 gap-10 items-center">

          {/* Left - Text Section */}
          <div className="max-w-xl md:max-w-2xl flex flex-col">
            <h1 className="text-white text-4xl sm:text-5xl md:text-6xl font-bold leading-tight">
              <DropText
                text="Platform Manajemen Event Modern"
                delay={150}
                animateBy="words"
                direction="top"
                onAnimationComplete={handleAnimationComplete}
                className="text-4xl md:text-5xl mb-1"
              />
            </h1>

            <p className="text-white mt-6 text-lg sm:text-xl opacity-90 leading-relaxed">
              Sistem informasi manajemen kegiatan yang memfasilitasi publikasi, pendaftaran, dan monitoring event secara online.
              Kelola event dengan efisien, terstruktur, dan mudah diakses.
            </p>

            <div className="flex flex-col md:flex-row gap-4 mt-8">
              <Link
                to="features"
                smooth={true}
                duration={500}
                className="bg-white/20 hover:bg-white/30 text-white font-semibold py-4 px-8 rounded-lg shadow-lg transition-all duration-300 transform hover:-translate-y-1 w-full md:w-auto inline-flex items-center justify-center gap-2 border border-white/30"
              >
                Jelajahi Fitur <FiArrowUpRight className="text-lg" />
              </Link>
              <a
                href="/event"
                className="bg-white/20 hover:bg-white/30 text-white font-semibold py-4 px-8 rounded-lg shadow-lg transition-all duration-300 transform hover:-translate-y-1 w-full md:w-auto inline-flex items-center justify-center gap-2 border border-white/30"
              >
                Lihat Event <FaArrowRight />
              </a>
            </div>
          </div>
          <div className="hidden md:flex mt-10 relative w-full h-[400px] justify-center items-center">
            <motion.img
              src="/loresass/hersec.png"
              alt="Hero Image"
              className="w-full h-full object-contain"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>



        </header>
      </div>
    </section>
  );
}
