import { Link, useNavigate, useLocation } from "react-router-dom";
import { isLoggedIn, logout } from "../../helper/ValidationToken";
import { useState, useEffect, useRef } from "react";
import { FaQrcode, FaSearch } from 'react-icons/fa';
import png from "@/assets/logoutama.png"
import pp from "@/assets/pp.png"
// Import SearchBar component
import { SearchBar } from "./SearchBar";

const Header = () => {
  const [loggedIn, setLoggedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);

  useEffect(() => {
    setLoggedIn(isLoggedIn());
    const onStorageChange = () => setLoggedIn(isLoggedIn());
    window.addEventListener("storage", onStorageChange);
    return () => window.removeEventListener("storage", onStorageChange);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [menuOpen]);

  const handleLogout = () => {
    logout(navigate);
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setMenuOpen(!menuOpen);
    setTimeout(() => setIsAnimating(false), 300);
  };

  const closeMenu = () => {
    if (menuOpen && !isAnimating) {
      setIsAnimating(true);
      setMenuOpen(false);
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const toggleSearchBar = () => {
    setShowSearchBar(!showSearchBar);
  };

  const handleSearchClose = () => {
    setShowSearchBar(false);
  };

  const isActivePath = (path: string) => {
    return location.pathname === path;
  };
  const isEventActive = location.pathname === "/event"
    || location.pathname.startsWith("/event/");



  return (
    <>
      <header className="fixed md:top-2 left-0 right-0 md:left-10 md:right-10 z-50 max-w-7xl mx-auto rounded-3xl">
        <div className="bg-gray-200 py-3 text-black shadow-lg px-4 md:px-10 flex items-center justify-between md:rounded-3xl">
          <div className="flex-shrink-0">
            <Link to="/" className="transition-colors duration-200">
              <img src={png} alt="Logo Utama" className="h-10" />
            </Link>
          </div>

          {/* Navigasi desktop */}
          <nav className="hidden md:flex space-x-6">
            <Link
              to="/"
              className={`font-medium px-3 py-2 rounded-md transition-colors duration-200 ${isActivePath("/") ? "bg-[#4B3483] text-white" : "hover:text-[#4B3483]"
                }`}
            >
              Beranda
            </Link>
            <Link
              to="/event"
              className={`font-medium px-3 py-2 rounded-md transition-colors duration-200 ${isEventActive ? "bg-[#4B3483] text-white" : "hover:text-[#4B3483]"
                }`}
            >
              Event
            </Link>

            <Link
              to="/qrscan"
              className={`font-medium px-3 py-2 rounded-md transition-colors duration-200 ${isActivePath("/qrscan") ? "bg-[#4B3483] text-white" : "hover:text-[#4B3483]"
                }`}
            >
              Scan
            </Link>
            <Link
              to="/jadwal"
              className={`font-medium px-3 py-2 rounded-md transition-colors duration-200 ${isActivePath("/jadwal") ? "bg-[#4B3483] text-white" : "hover:text-[#4B3483]"
                }`}
            >
              Jadwal
            </Link>
            <Link
              to="/komunitas"
              className={`font-medium px-3 py-2 rounded-md transition-colors duration-200 ${isActivePath("/komunitas") ? "bg-[#4B3483] text-white" : "hover:text-[#4B3483]"
                }`}
            >
              Komunitas
            </Link>
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            {/* Tombol Search Desktop - SEKARANG PAKAI SearchBar */}
            <button
              onClick={toggleSearchBar}
              className="p-2 rounded-full hover:bg-gray-300 transition-colors duration-200"
              aria-label="Search"
            >
              <FaSearch className="w-5 h-5 text-gray-700" />
            </button>

            {loggedIn ? (
              <>
                <button
                  onClick={handleLogout}
                  className="bg-[#4B3483] text-white px-5 py-1.5 rounded-full font-medium hover:bg-[#3a2e66] transition-colors duration-200"
                >
                  Logout
                </button>
                <Link
                  to="/profile"
                  className="w-10 h-10 rounded-full overflow-hidden"
                >
                  <img
                    src={pp}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </Link>
              </>
            ) : (
              <Link
                to="/login"
                className="bg-[#4B3483] text-white px-5 py-1.5 rounded-full font-medium hover:bg-[#3a2e66] transition-colors duration-200"
              >
                Login
              </Link>
            )}
          </div>

          {/* Hamburger menu icon mobile */}
          <div className="md:hidden flex items-center space-x-3">
            {/* Tombol Search Mobile */}
            <button
              onClick={toggleSearchBar}
              className="p-2 rounded-full hover:bg-gray-300 transition-colors duration-200"
              aria-label="Search"
            >
              <FaSearch className="w-5 h-5 text-gray-700" />
            </button>

            <button
              onClick={toggleMenu}
              className="relative w-10 h-10 flex flex-col justify-center items-center group focus:outline-none"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <span
                className={`block absolute h-0.5 w-6 bg-gray-800 rounded transition-all duration-300 ease-out
                  ${menuOpen ? "rotate-45 translate-y-0" : "-translate-y-2"}`}
              />
              <span
                className={`block absolute h-0.5 w-6 bg-gray-800 rounded transition-all duration-300 ease-out
                  ${menuOpen ? "opacity-0" : "opacity-100"}`}
              />
              <span
                className={`block absolute h-0.5 w-6 bg-gray-800 rounded transition-all duration-300 ease-out
                  ${menuOpen ? "-rotate-45 translate-y-0" : "translate-y-2"}`}
              />
            </button>
          </div>
        </div>

        {/* GUNAKAN SearchBar COMPONENT YANG SUDAH DIBUAT */}
        <SearchBar isOpen={showSearchBar} onClose={handleSearchClose} />

        {/* Mobile Menu Overlay */}
        <div
          className={`md:hidden fixed inset-0 z-40 transition-all duration-300 ease-in-out ${menuOpen ? 'opacity-50 visible' : 'opacity-0 invisible delay-100'
            }`}
          onClick={closeMenu}
        >
          <div className="absolute inset-0 bg-black bg-opacity-30 backdrop-blur-sm"></div>
        </div>

        {/* Mobile Menu */}
        <div
          ref={menuRef}
          className={`md:hidden fixed top-0 right-0 bottom-0 z-50 bg-white shadow-xl w-80 max-w-full transform transition-all duration-300 ease-in-out ${menuOpen ? "translate-x-0" : "translate-x-full"
            }`}
        >
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <Link to="/" onClick={closeMenu} className="flex items-center">
              <img src={png} alt="Logo Utama" className="h-8" />
            </Link>
            <button
              onClick={closeMenu}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Close menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="h-full overflow-y-auto py-6 px-6">
            {/* Search Bar Mobile di dalam menu - GUNAKAN SearchBar JUGA */}
            <div className="mb-6">
              <SearchBar isOpen={true} onClose={handleSearchClose} />
            </div>

            <div className="flex flex-col space-y-2">
              <Link
                to="/"
                onClick={closeMenu}
                className={`font-medium py-4 px-4 rounded-lg transition-all duration-200 flex items-center ${isActivePath("/")
                  ? "bg-[#4B3483] text-white"
                  : "hover:bg-[#4B3483] hover:text-white"
                  }`}
              >
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Beranda
              </Link>
              <Link
                to="/event"
                onClick={closeMenu}
                className={`font-medium py-4 px-4 rounded-lg transition-all duration-200 flex items-center ${isActivePath("/event")
                  ? "bg-[#4B3483] text-white"
                  : "hover:bg-[#4B3483] hover:text-white"
                  }`}
              >
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Event
              </Link>
              <Link
                to="/qrscan"
                onClick={closeMenu}
                className={`font-medium py-4 px-4 rounded-lg transition-all duration-200 flex items-center ${isActivePath("/qrscan")
                  ? "bg-[#4B3483] text-white"
                  : "hover:bg-[#4B3483] hover:text-white"
                  }`}
              >
                <FaQrcode className="w-5 h-5 mr-3" />
                Scan
              </Link>
              <Link
                to="/jadwal"
                onClick={closeMenu}
                className={`font-medium py-4 px-4 rounded-lg transition-all duration-200 flex items-center ${isActivePath("/jadwal")
                  ? "bg-[#4B3483] text-white"
                  : "hover:bg-[#4B3483] hover:text-white"
                  }`}
              >
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
                Jadwal
              </Link>
              <Link
                to="/komunitas"
                onClick={closeMenu}
                className={`font-medium py-4 px-4 rounded-lg transition-all duration-200 flex items-center ${isActivePath("/komunitas")
                  ? "bg-[#4B3483] text-white"
                  : "hover:bg-[#4B3483] hover:text-white"
                  }`}
              >
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
                Komunitas
              </Link>
              
            </div>

            <div className="pt-8 mt-8 border-t border-gray-200">
              {loggedIn ? (
                <>
                  <div className="flex items-center mb-6 px-4 py-3 bg-gray-100 rounded-lg">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#4B3483]">
                      <img
                        src={pp}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="ml-3">
                      <p className="font-medium text-gray-900">Profil Saya</p>
                      <Link
                        to="/profile"
                        onClick={closeMenu}
                        className="text-[#4B3483] text-sm font-medium hover:underline"
                      >
                        Lihat profil
                      </Link>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full bg-[#4B3483] text-white py-3 rounded-lg font-medium hover:bg-[#3a2e66] transition-colors duration-200 flex items-center justify-center"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-colors duration-200 bg-[#4B3483] text-white hover:bg-[#3a2e66]"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  <span>Login</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;