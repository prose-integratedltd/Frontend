import { selectIsAuthenticated } from "@/features/auth/authSelectors";
import NotificationProvider from "@/providers/NotificationProvider";
import { useAppSelector } from "@/store/hooks";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function ProtectedRoute() {
  const authenticated = useAppSelector(selectIsAuthenticated);
  const initialized = useAppSelector((state) => state.auth.initialized);

  const location = useLocation();

  if (!initialized) {
    return null;
  }

  if (!authenticated) {
    const redirectTo = encodeURIComponent(
      `${location.pathname}${location.search}`,
    );

    return <Navigate to={`/login?redirect=${redirectTo}`} replace />;
  }

  return (
    <NotificationProvider>
      <Outlet />
    </NotificationProvider>
  );
}
