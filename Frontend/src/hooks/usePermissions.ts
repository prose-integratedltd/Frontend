// hooks/usePermissions.ts
import { useAppSelector } from "@/store/hooks";

export function usePermissions() {
  const isStaff = useAppSelector((state) => state.auth.user?.is_staff ?? false);
  const permissions = useAppSelector(
    (state) => state.auth.user?.permissions ?? [],
  );

  const permissionSet = new Set(permissions);

  const hasPermission = (permission: string) =>
    isStaff ? true : permissionSet.has(permission);

  const hasAnyPermission = (perms: string[]) =>
    perms.some((p) => permissionSet.has(p));

  const hasAllPermissions = (perms: string[]) =>
    perms.every((p) => permissionSet.has(p));

  return {
    permissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
}
