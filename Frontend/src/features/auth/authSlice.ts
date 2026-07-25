import type { AuthState } from "@/types/AuthTypes";
import { createSlice } from "@reduxjs/toolkit";
import { fetchMe, login, logout } from "./authThunks";

const initialState: AuthState = {
  user: null,
  loginLoading: false,
  userLoading: false,
  initialized: false,
  error: null,
};
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loginLoading = false;
        state.error = null;
      })
      .addCase(login.pending, (state) => {
        state.loginLoading = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.loginLoading = false;
        state.error = action.payload ?? { message: "Failed to Login" };
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
        state.error = null;
        state.userLoading = false;
      })
      .addCase(fetchMe.pending, (state) => {
        state.userLoading = true;
      })
      .addCase(fetchMe.rejected, (state, action) => {
        state.initialized = true;
        state.userLoading = false;
        if (action.payload?.status === 401) {
          state.user = null;
          state.error = null;
          return;
        }
        state.error = action.payload ?? { message: "Unknown error" };
      })
      .addCase(logout.fulfilled, (state) => ({
        ...initialState,
        initialized: state.initialized,
      }))
      .addCase(logout.rejected, (state, action) => {
        state.error = action.payload ?? { message: "Logout Failed" };
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
