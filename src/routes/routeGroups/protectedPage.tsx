import type { ReactNode } from "react";
import type { UIMatch } from "react-router-dom";
import PermissionProtectedRoute from "@/components/auth/ProtectedRoute";
import type { PermissionCode } from "@/constants/permissions";

export const protectedPage = (permission: PermissionCode, page: ReactNode) => (
  <PermissionProtectedRoute permission={permission}>{page}</PermissionProtectedRoute>
);

export const breadcrumbWithParam = (label: string, param: string) => (
  match: UIMatch,
) => `${label} ${match.params[param]}`;
