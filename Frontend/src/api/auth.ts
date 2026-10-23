import type { LoginCredentials, User } from "@/types/AuthTypes";

import { API } from ".";

export const login = async (credentials: LoginCredentials) => {
  return await API.post("/auth/login/", credentials);
};

export const me = async () => {
  return await API.get<User>("/auth/me/");
};

export const requestPasswordReset = async (email: string) => {
  return API.post("/auth/password-reset/", {
    email,
  });
};
export const validateResetToken = (uid: string, token: string) => {
  return API.post("/auth/password-reset/validate/", {
    uid,
    token,
  });
};

export const resetPassword = (
  uid: string,
  token: string,
  password: string,
  confirmPassword: string,
) => {
  return API.post("/auth/password-reset/confirm/", {
    uid,
    token,
    new_password: password,
    new_password_confirm: confirmPassword,
  });
};

export const changePassword = (
  oldPassword: string,
  newPassword: string,
  newPasswordConfirm: string,
) =>
  API.post("/auth/me/change-password/", {
    old_password: oldPassword,
    new_password: newPassword,
    new_password_confirm: newPasswordConfirm,
  });


export const logout = async () => {
  return await API.post("/auth/logout/");
};
