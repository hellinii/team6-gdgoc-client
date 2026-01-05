import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/app/auth/auth.store";
import type { Role } from "@/app/auth/auth.types";

export function RequireAuth() {
  const { isAuthenticated } = useAuth();
  const loc = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/" replace state={{ from: loc.pathname }} />;
  }
  return <Outlet />;
}

export function RequireRole({ allow }: { allow: Array<Exclude<Role, "PENDING">> }) {
  const { isAuthenticated, role } = useAuth();
  const loc = useLocation();

  if (!isAuthenticated) return <Navigate to="/" replace state={{ from: loc.pathname }} />;
  if (!role || role === "PENDING" || !allow.includes(role)) {
    return <Navigate to="/" replace state={{ denied: loc.pathname }} />;
  }

  return <Outlet />;
}
