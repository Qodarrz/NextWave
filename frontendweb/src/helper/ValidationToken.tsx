export const getToken = (): string | null => {
  return localStorage.getItem("token");
};

export const isLoggedIn = (): boolean => {
  return !!getToken();
};

export const logout = (navigate: (path: string) => void) => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  navigate("/");

  window.location.reload();
};

// helper/ValidationToken.ts
export const isAdmin = () => {
  const token = localStorage.getItem("token");
  if (!token) return false;
  
  // Decode token untuk memeriksa peran (role) pengguna
  const payload = JSON.parse(atob(token.split('.')[1]));
  return payload.role === "admin";
};