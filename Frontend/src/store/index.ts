import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/authSlice";
import systemReducer from "@/features/system/systemSlice";
import dashboardUIReducer from "@/features/dashboard/store/dashboardSlice";
import notificationReducer from "@/features/notifications/notificationSlice";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    system: systemReducer,
    dashboardUI: dashboardUIReducer,
    notification: notificationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
