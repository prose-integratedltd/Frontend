import type { ReactNode } from "react";
import { usePermissions } from "@/hooks/usePermissions";
import type {
  PermissionMode,
  PermissionRequirement,
} from "@/hooks/usePermissions";

interface PermissionProps {
  permission: PermissionRequirement;
  mode?: PermissionMode;
  fallback?: ReactNode;
  children: ReactNode;
}

export function Permission({
  permission,
  mode = "any",
  fallback = null,
  children,
}: PermissionProps) {
  const { can } = usePermissions();

  return can(permission, mode) ? <>{children}</> : <>{fallback}</>;
}