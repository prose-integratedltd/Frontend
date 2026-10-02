import { useEffect, useRef } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import Loader from "@/components/Loader";
import { usePermissions } from "@/hooks/usePermissions";
import type {
  PermissionMode,
  PermissionRequirement,
} from "@/hooks/usePermissions";
import { useAppSelector } from "@/store/hooks";

interface ProtectedRouteProps {
  permission: PermissionRequirement;
  mode?: PermissionMode;
  children: React.ReactNode;
  redirectTo?: string;
}

export default function ProtectedRoute({
  permission,
  mode = "any",
  children,
  redirectTo = "/",
}: ProtectedRouteProps) {
  const user = useAppSelector((state) => state.auth.user);
  const initialized = useAppSelector((state) => state.auth.initialized);
  const { can } = usePermissions();
  const location = useLocation();
  const lastDenial = useRef<string | null>(null);

  const permissionKey = Array.isArray(permission)
    ? permission.join("|")
    : permission;
  const authorized = Boolean(user) && can(permission, mode);
  const denied = initialized && Boolean(user) && !authorized;

  useEffect(() => {
    if (!denied) {
      lastDenial.current = null;
      return;
    }

    const denialKey = `${location.pathname}:${permissionKey}:${mode}`;
    if (lastDenial.current !== denialKey) {
      toast.error("You do not have permission to view this page.");
      lastDenial.current = denialKey;
    }
  }, [denied, location.pathname, mode, permissionKey]);

  if (!initialized) {
    return <Loader isExiting={false} />;
  }

  if (!user) {
    const redirect = encodeURIComponent(
      `${location.pathname}${location.search}`,
    );
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (!authorized) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
}