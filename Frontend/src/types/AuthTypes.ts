import type { RoleType } from "@/features/dashboard/types/dashboardContract";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  department: string;
  permissions: string[];
  roles: RoleType[];
  avatar?: string
  is_staff?:boolean
  is_superuser?: boolean
}
export interface LoginCredentials {
  email: string;
  password: string;
}
export interface LoginResponse {
  token: string;
}

export interface AuthState {
  user: User | null;
  loginLoading: boolean;
  userLoading: boolean;
  error: ApiError | null;
//   isAuthenticated: boolean;
  initialized: boolean;
}

export interface ApiError {
  status?: number;
  message: string;
  errors?: Record<string, string[]>;
  isNetworkError?: boolean;
}

export interface ParsedApiError {
  status?: number;
  data: ApiError;
  isNetworkError: boolean;
}