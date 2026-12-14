import type { RootState } from "@/store";
import { createSelector } from "@reduxjs/toolkit";

export const selectNotificationHydrated = (state: RootState) =>
  state.notification.hydrated;

export const selectNotificationState = (state: RootState) => state.notification;

export const selectNotifications = (state: RootState) =>
  state.notification.items;

export const selectUnreadCount = (state: RootState) =>
  state.notification.unreadCount;

export const selectNotificationLoading = (state: RootState) =>
  state.notification.loading;

export const selectNotificationError = (state: RootState) =>
  state.notification.error;

export const selectNotificationConnected = (state: RootState) =>
  state.notification.connected;

export const selectUnreadNotifications = (state: RootState) =>
  state.notification.items.filter((notification) => !notification.is_read);

export const selectReadNotifications = (state: RootState) =>
  state.notification.items.filter((notification) => notification.is_read);

export const selectHighPriorityNotifications = (state: RootState) =>
  state.notification.items.filter(
    (notification) =>
      notification.priority === "high" || notification.priority === "critical",
  );
export const selectLatestNotifications = (count = 10) =>
  createSelector([selectNotifications], (notifications) =>
    notifications.slice(0, count),
  );
