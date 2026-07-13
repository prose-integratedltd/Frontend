import type { RootState } from "@/store";

export const selectIsAuthenticated = (state: RootState) =>
  state.auth.user !== null;
