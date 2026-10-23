import type { RootState } from "@/store";

export const selectIsAuthenticated = (state: RootState) =>
  state.auth.user !== null;
export const selectIsPasswordExpired = (state: RootState) => state.auth.user?.passwordExpired;
