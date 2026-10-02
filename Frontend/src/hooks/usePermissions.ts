// hooks/usePermissions.ts
import { useCallback, useMemo } from "react";
import { useAppSelector } from "@/store/hooks";
import type { PermissionCode } from "@/constants/permissions";

const EMPTY_PERMISSIONS: readonly string[] = [];

export type PermissionMode = "any" | "all";
export type PermissionRequirement =
  | PermissionCode
  | readonly PermissionCode[];

export function usePermissions() {
  const isStaff = useAppSelector((state) => state.auth.user?.is_staff ?? false);
  const permissions = useAppSelector(
    (state) => state.auth.user?.permissions ?? EMPTY_PERMISSIONS,
  );

  const permissionSet = useMemo(() => new Set(permissions), [permissions]);

  const hasPermission = useCallback(
    (permission: PermissionCode) => isStaff || permissionSet.has(permission),
    [isStaff, permissionSet],
  );

  const hasAnyPermission = useCallback(
    (perms: readonly PermissionCode[]) =>
      perms.length > 0 && (isStaff || perms.some((permission) => permissionSet.has(permission))),
    [isStaff, permissionSet],
  );

  const hasAllPermissions = useCallback(
    (perms: readonly PermissionCode[]) =>
      isStaff || perms.every((permission) => permissionSet.has(permission)),
    [isStaff, permissionSet],
  );

  const can = useCallback(
    (requirement: PermissionRequirement, mode: PermissionMode = "any") => {
      if (typeof requirement === "string") {
        return hasPermission(requirement);
      }

      return mode === "all"
        ? hasAllPermissions(requirement)
        : hasAnyPermission(requirement);
    },
    [hasAllPermissions, hasAnyPermission, hasPermission],
  );

  return {
    permissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    can,
  };
}
