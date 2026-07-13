import { selectIsAuthenticated } from "@/features/auth/authSelectors";
import { useAppSelector } from "@/store/hooks";
import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute() {
  const authenticated = useAppSelector(selectIsAuthenticated);

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
