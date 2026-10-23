import { useEffect, useRef } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { toast } from "sonner";

import Loader from "@/components/Loader";
import NotificationProvider from "@/providers/NotificationProvider";

import { selectIsAuthenticated } from "@/features/auth/authSelectors";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { fetchMe } from "@/features/auth/authThunks";
import ChangePasswordModal from "@/components/auth/ChangePasswordModal";

export default function ProtectedRoute() {
  const authenticated = useAppSelector(selectIsAuthenticated);
  const initialized = useAppSelector((state) => state.auth.initialized);
  const user = useAppSelector((state) => state.auth.user);

  const dispatch = useAppDispatch();
  const location = useLocation();

  // Prevent duplicate toasts when this component re-renders.
  const passwordToastShown = useRef<string | null>(null);

  const mustChangePassword = user?.password_change_required === true;

  useEffect(() => {
    const handlePasswordChangeRequired = () => {
      void dispatch(fetchMe())
        .unwrap()
        .catch(() => {
          toast.error("Unable to refresh your account status.");
        });
    };

    window.addEventListener(
      "password-change-required",
      handlePasswordChangeRequired,
    );

    return () => {
      window.removeEventListener(
        "password-change-required",
        handlePasswordChangeRequired,
      );
    };
  }, [dispatch]);

  useEffect(() => {
    if (!authenticated || !user) return;

    const warning = user.password_expiry_warning;


    if (warning) {
      const warningKey = `warning-${warning.expiry_date}`;

      if (passwordToastShown.current === warningKey) return;

      passwordToastShown.current = warningKey;

      toast.warning("Password expiring soon", {
        description: warning.message,
      });
    }
  }, [authenticated, user]);

  if (!initialized) {
    return <Loader isExiting={false} />;
  }

  if (!authenticated) {
    const redirectTo = encodeURIComponent(
      `${location.pathname}${location.search}`,
    );

    return <Navigate to={`/login?redirect=${redirectTo}`} replace />;
  }

  return (
    <NotificationProvider>
      <div
        className={
          mustChangePassword
            ? "pointer-events-none select-none blur-sm"
            : undefined
        }
        aria-hidden={mustChangePassword || undefined}
      >
        <Outlet />
      </div>

      {mustChangePassword && (
        <ChangePasswordModal
          onPasswordChanged={async () => {
            await dispatch(fetchMe()).unwrap();
          }}
        />
      )}
    </NotificationProvider>
  );
}
