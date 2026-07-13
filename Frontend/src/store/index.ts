import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/authSlice";
import systemReducer from "@/features/system/systemSlice"
export const store = configureStore({
  reducer: {
    auth: authReducer,
    system: systemReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
