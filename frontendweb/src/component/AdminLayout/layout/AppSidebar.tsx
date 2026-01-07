import { useCallback } from "react";
import { Link, useLocation } from "react-router";
import {
  LayoutDashboardIcon,
  CalendarPlusIcon,
  CalendarDaysIcon,
  Users2Icon,
  FileBadgeIcon,
  BarChart3Icon,
  TrendingUpIcon,
  DownloadIcon,
} from "lucide-react";

import { useSidebar } from "../context/SidebarContext";
import gambarpng from "../../../assets/logoutama.png";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string }[];
};

const navItems: NavItem[] = [
  {
    icon: <LayoutDashboardIcon />,
    name: "Dashboard",
    path: "/admin",
  },
  {
    icon: <CalendarPlusIcon />,
    name: "Buat Event",
    path: "/admin/add-event",
  },
  {
    icon: <CalendarDaysIcon />,
    name: "Daftar Event",
    path: "/admin/view-event",
  },
  {
    icon: <Users2Icon />,
    name: "Data Peserta",
    path: "/admin/users",
  },
  // {
  //   icon: <FileBadgeIcon />,
  //   name: "Manajemen Sertifikat",
  //   path: "/admin/sertifikat",
  // },
  // {
  //   icon: <BarChart3Icon />,
  //   name: "Statistik Umum",
  //   path: "/admin/statistik",
  // },
  {
    icon: <TrendingUpIcon />,
    name: "Statistik Bulanan",
    path: "/admin/statistik-bulanan",
  },
  {
    icon: <DownloadIcon />,
    name: "Ekspor Data",
    path: "/admin/export",
  },
];


const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();


  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  const renderMenuItems = (items: NavItem[]) => (
    <ul className="flex flex-col gap-4">
      {items.map((nav) => (
        <li key={nav.name}>
          {nav.path && (
            <Link
              to={nav.path}
              className={`menu-item group ${isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
            >
              <span
                className={`menu-item-icon-size ${isActive(nav.path)
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                  }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{nav.name}</span>
              )}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Logo */}
      <div
        className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
          }`}
      >
        <Link to="/admin" className="flex items-center">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              {/* Logo versi light */}
              <img
                className="dark:hidden"
                src={gambarpng}
                alt="Logo"
                width={70}
                height={40}
              />
              {/* Logo versi dark */}
              <img
                className="hidden dark:block"
                src={gambarpng}
                alt="Logo"
                width={70}
                height={40}
              />
            </>
          ) : (
            // Logo kecil (icon) saat sidebar collapsed
            <img
              src={gambarpng}
              alt="Logo"
              width={32}
              height={32}
            />
          )}
        </Link>

      </div>

      {/* Menu */}
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? "Menu" : "•••"}
              </h2>
              {renderMenuItems(navItems)}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
