import type { LoginCredentials, User } from "@/types/AuthTypes";

import { API } from ".";

export const login = async (credentials: LoginCredentials) => {
  return await API.post("/auth/login/", credentials);
};

export const me = async () => {
  return await API.get<User>("/auth/me/");
};

export const requestPasswordReset = async (email: string) => {
  return await API.post("/auth/request-password-reset/", email);
};
export const resetPassword = async (
  uid: string,
  token: string,
  password: string,
) => {
  return await API.post("/auth/reset-password/", { uid, token, password });
};
export const logout = async () => {
  return await API.post("/auth/logout/");
};
