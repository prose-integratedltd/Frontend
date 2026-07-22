import { selectIsAuthenticated } from "@/features/auth/authSelectors";
import { useAppSelector } from "@/store/hooks";
import { Navigate, Outlet } from "react-router-dom";

export default function GuestRoute() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const initialized = useAppSelector((state) => state.auth.initialized);

  if (!initialized) return null;
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
