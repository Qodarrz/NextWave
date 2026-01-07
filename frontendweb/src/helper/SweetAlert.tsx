// src/components/ProtectedRoute.tsx
import type { JSX } from "react";
import { Navigate } from "react-router-dom";
import Swal from "sweetalert2";

interface SweetAlertProps {
  element: JSX.Element;
  isAllowed: boolean;
  redirectTo?: string;
  alertMessage?: string;
}

const SweetAlert: React.FC<SweetAlertProps> = ({
  element,
  isAllowed,
  redirectTo = "/",
  alertMessage = "Anda harus login terlebih dahulu"
}) => {
  if (!isAllowed) {
    Swal.fire({
      icon: "warning",
      title: "Akses Ditolak",
      text: alertMessage,
      confirmButtonText: "OK"
    });
    return <Navigate to={redirectTo} replace />;
  }
  return element;
};

export default SweetAlert;
