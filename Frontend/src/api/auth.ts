import type { LoginCredentials, User } from "@/types/AuthTypes";

import { API } from ".";

export const login = async (credentials: LoginCredentials) => {
    return await API.post("/login", credentials)
}

export const me = async () => {
    return await API.get<User>("/me")
}

export const requestPasswordReset = async (email: string) => {
    return await API.post("/request-password-reset", email)
}
export const resetPassword = async (uid: string, token: string, password: string) => {
    return await API.post("/reset-password", { uid, token, password })
}
export const logout = async () => {
    return await API.post("/logout")
}