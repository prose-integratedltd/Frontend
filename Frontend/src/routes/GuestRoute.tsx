import { selectIsAuthenticated } from "@/features/auth/authSelectors";
import { useAppSelector } from "@/store/hooks";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function GuestRoute() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const initialized = useAppSelector((state) => state.auth.initialized);
  const location = useLocation();

  if (!initialized) return null;
  if (isAuthenticated) {
    const redirectParam = new URLSearchParams(location.search).get("redirect");
    const fallbackPath = redirectParam && redirectParam.startsWith("/") ? redirectParam : "/";

    return <Navigate to={fallbackPath} replace />;
  }

  return <Outlet />;
}
