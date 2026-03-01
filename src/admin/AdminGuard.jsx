import { Navigate, Outlet } from "react-router-dom";

export default function AdminGuard() {
  const uid =
    localStorage.getItem("admin_uid") ||
    sessionStorage.getItem("admin_uid");

  if (!uid) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}