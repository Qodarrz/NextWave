import { useState, useEffect } from "react";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { Link } from "react-router";
import { useNavigate } from "react-router-dom";
import { Home, LogOut } from "lucide-react"


export default function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);


  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  interface User {
    id: number;
    nama_lengkap: string;
    email: string;
    no_handphone: string | null;
    role: string;
    alamat: string | null;
    pendidikan_terakhir: string | null;
    status_akun: string;
    otp_expires: string | null;
    last_activity: string;
    createdAt: string;
    updatedAt: string;
  }


  useEffect(() => {
    async function fetchUser() {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Gagal ambil data user");
        const data = await res.json();
        setUser(data);
      } catch (error) {
        console.error(error);
      }
    }
    fetchUser();
  }, []);

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();

    sessionStorage.clear();

    document.cookie.split(";").forEach((c) => {
      document.cookie =
        c.trim().split("=")[0] +
        "=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/";
    });

    navigate("/");
  }



  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        className="flex items-center text-gray-700 dropdown-toggle dark:text-gray-400"
      >
        <span className="block mr-1 font-medium text-theme-sm">
          {user ? user.nama_lengkap : "Loading..."}
        </span>
        <svg
          className={`stroke-gray-500 dark:stroke-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
            }`}
          width="18"
          height="20"
          viewBox="0 0 18 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.3125 8.65625L9 13.3437L13.6875 8.65625"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute right-0 mt-[17px] flex w-[260px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark"
      >
        {user && (
          <div>
            <span className="block font-medium text-gray-700 text-theme-sm dark:text-gray-400">
              {user.nama_lengkap}
            </span>
            <span className="mt-0.5 block text-theme-xs text-gray-500 dark:text-gray-400">
              {user.email}
            </span>
          </div>
        )}

        <ul className="flex flex-col gap-1 pt-2 pb-3 border-b border-gray-200 dark:border-gray-800"></ul>
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2 mt-3 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
        >
          <Home className="w-5 h-5" />
          Home
        </Link>

        <button
          onClick={handleLogout}
          className="w-full text-left flex items-center gap-3 px-3 py-2 mt-3 font-medium text-gray-700 rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>

      </Dropdown>
    </div>
  );
}
