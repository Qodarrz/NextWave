import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Login from "./pages/Login";
import Home from "./pages/Home";
import QrScan from "./pages/user/QrScan";
import Profile from "./pages/user/Profile";
import Event from "./pages/user/Event";
import UserLayout from "./pages/layout/userLayout";
import ScrollToTop from "./component/Pages/ScrollTop";
import SweetAlert from "./helper/SweetAlert";
import EventDetail from "./pages/user/DetailEvent";
import NotFoundPage from "./component/Pages/NotFound";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifikasiOtp";
import JadwalEvent from "./pages/user/JadwalEvent";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import GoogleCallback from "./pages/GoogleCallback";
import SearchResults from './pages/user/SearchResults';
import AdminLayout from "./component/AdminLayout/layout/AppLayout";
import Dashboard from "./component/AdminLayout/pages/Dashboard/Home";
import DataBulanan from "./component/AdminLayout/pages/DataBulanan/BarChart";
import Users from "./component/AdminLayout/pages/Users/BarChart";
import AddEvent from "./component/AdminLayout/pages/Event/AddEvent"
import EditEvent from "./component/AdminLayout/pages/Event/EditEvent"
import ViewEvent from "./component/AdminLayout/pages/Event/ViewEvent"
import AdminEvent from "./component/AdminLayout/pages/Event/ViewEventDetail"
import Export from "./component/AdminLayout/pages/ExportCsv/Export"
import Komunitas from "./pages/user/Komunitas";
import KomunitasDetail from "./pages/user/KomunitasDetail";
import ResetPassword from "./pages/ResetPassword";
import ForgotPassword from "./pages/ForgotPassword";


function OtpRedirectHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const token_email = localStorage.getItem("token_email");
    if (token_email) {
      navigate("/verifyotp");
    }
  }, [navigate]);

  return null; // tidak render apapun
}

function App() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  return (
    <Router>
      <ScrollToTop />
      <OtpRedirectHandler />
      <Routes>

        <Route path="/" element={<UserLayout />}>
          <Route index element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route
            path="/event/:id"
            element={<EventDetail />
            }
          />
          <Route path="qrscan" element={
            <SweetAlert
              isAllowed={!!token && (role === "user" || role === "admin")}
              element={<QrScan />}
              alertMessage="Silakan login untuk mengakses QR Scan"
            />
          } />
          <Route
            path="event"
            element={
              <Event />

            }
          />
          <Route
            path="komunitas"
            element={
              <Komunitas />

            }
          />
          <Route
            path="komunitas/:id"
            element={
              <KomunitasDetail />

            }
          />
          <Route
            path="jadwal"
            element={
              <SweetAlert
                isAllowed={!!token && (role === "user" || role === "admin")}
                element={<JadwalEvent />}
                alertMessage="Silakan login untuk mengakses Event"
              />
            }
          />
          <Route
            path="profile"
            element={
              <SweetAlert
                element={<Profile />}
                isAllowed={!!token && role === "user"}
                alertMessage="Silakan login untuk mengakses Profil"
              />
            }
          />
        </Route>

        {role === "admin" && token && (
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="statistik-bulanan" element={<DataBulanan />} />
            <Route path="users" element={<Users />} />
            <Route path="add-event" element={<AddEvent />} />
            <Route path="edit-event/:id" element={<EditEvent />} />
            <Route path="view-event" element={<ViewEvent />} />
            <Route path="view-event/events/:id" element={<AdminEvent />} />
            <Route path="export" element={<Export />} />

          </Route>
        )}



        {/* Auth route */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verifyotp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Fallback */}
        <Route path="/auth/google/callback" element={<GoogleCallback />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {/* ✅ ToastContainer ditaruh di root App */}
      <ToastContainer />
    </Router>
  );
}

export default App;
