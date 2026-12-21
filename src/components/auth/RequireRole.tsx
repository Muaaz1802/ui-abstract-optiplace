import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import type { ReactElement } from "react";

export function RequireRole({
  roles,
  children,
}: {
  roles: Array<"admin" | "staff" | "customer">;
  children: ReactElement;
}) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/signin" state={{ from: location.pathname }} replace />;
  if (!roles.includes(user.role as "admin" | "staff" | "customer")) return <Navigate to="/shop" replace />;
  return children;
}
