export type GroupType =
  | "EXECUTIVE "
  | "MANAGER"
  | "FINANCE"
  | "CUSTOMER_CARE"
  | "WAREHOUSE"
  | "TRANSPORT"
  | "ADMIN";
export type RoleType = "MANAGER" | "HOD" | "USER";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  department: string;
  permissions: string[];
  role: RoleType;
  groups: GroupType[];
  avatar?: string;
  is_staff?: boolean;
  is_superuser?: boolean;
  passwordExpired?: boolean;
  password_change_required?: boolean;
  password_change_reason?: "first_login" | "expired" | null;
  password_expiry_warning?: {
    message?: string;
    days_remaining?: number;
    expiry_date?: string;
  };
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
