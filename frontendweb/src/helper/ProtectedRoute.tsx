/* eslint-disable @typescript-eslint/no-explicit-any */
import {jwtDecode} from "jwt-decode";

interface JwtPayload {
  role?: string;
  [key: string]: any;
}

function getUserRole(): string | null {
  const token = localStorage.getItem("token");

  if (!token) return null;

  try {
    const decoded: JwtPayload = jwtDecode(token);
    return decoded.role || null;
  } catch (error) {
    console.error("Gagal mendecode token:", error);
    return null;
  }
}

export default getUserRole;
