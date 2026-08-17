import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import {
  fetchNotifications,
  loadMoreNotifications,
  fetchUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearNotifications,
} from "./notificationThunk";

import type { Notification, NotificationState } from "./types";

const initialState: NotificationState = {
  items: [],

  unreadCount: 0,

  loading: false,

  loadingMore: false,

  page: 1,

  pageSize: 20,

  hasMore: true,

  error: null,

  connected: false,
  hydrated: false,
  realtimeDuringHydration: [],
};

const notificationSlice = createSlice({
  name: "notification",

  initialState,

  reducers: {
    /**
     * WebSocket connection state
     */
    setConnected(state, action: PayloadAction<boolean>) {
      state.connected = action.payload;
    },

    /**
     * Receive realtime notification
     *
     * Source:
     * WebSocket notification.created
     */
    notificationReceived(state, action: PayloadAction<Notification>) {
      const notification = action.payload;
      const exists = state.items.some((item) => item.id === notification.id);
      if (!exists) {
        state.items.unshift(notification);
      } else {
        const index = state.items.findIndex(
          (item) => item.id === notification.id,
        );
        if (index !== -1) {
          state.items[index] == notification;
        }
      }
      if (
        !state.hydrated &&
        !state.realtimeDuringHydration.includes(notification.id)
      ) {
        state.realtimeDuringHydration.push(notification.id);
      }
      if (!exists && !notification.is_read) {
        state.unreadCount++;
      }
    },
    notificationReadUpdated(
      state,
      action: PayloadAction<{
        id: number;
        is_read: boolean;
      }>,
    ) {
      const { id, is_read } = action.payload;
      if (!state.hydrated && !state.realtimeDuringHydration.includes(id)) {
        state.realtimeDuringHydration.push(id);
      }

      const notification = state.items.find((item) => item.id === id);

      if (!notification) {
        return;
      }

      if (!notification.is_read && is_read) {
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }

      if (notification.is_read && !is_read) {
        state.unreadCount++;
      }

      notification.is_read = is_read;

      if (!is_read) {
        notification.read_at = null;
      }
    },

    setUnreadCount(state, action: PayloadAction<number>) {
      state.unreadCount = Math.max(0, action.payload);
    },
    markAllNotificationsReadRealtime(state) {
      if (!state.hydrated) {
        for (const notification of state.items) {
          if (!state.realtimeDuringHydration.includes(notification.id)) {
            state.realtimeDuringHydration.push(notification.id);
          }
        }
      }

      state.items.forEach((notification) => {
        notification.is_read = true;

        notification.read_at = notification.read_at ?? new Date().toISOString();
      });

      state.unreadCount = 0;
    },

    clearNotificationState(state) {
      state.items = [];

      state.unreadCount = 0;

      state.hydrated = false;

      state.realtimeDuringHydration = [];

      state.loading = false;

      state.loadingMore = false;

      state.page = 1;

      state.hasMore = true;

      state.error = null;

      state.connected = false;
    },
  },

  extraReducers: (builder) => {
    builder.addCase(fetchNotifications.pending, (state) => {
      state.loading = true;

      state.error = null;
    });

    builder.addCase(fetchNotifications.fulfilled, (state, action) => {
      state.loading = false;

      const apiNotifications = action.payload.results;

      const realtimeIds = new Set(state.realtimeDuringHydration);

      const merged = new Map<number, Notification>();

      for (const notification of apiNotifications) {
        merged.set(notification.id, notification);
      }

      for (const notification of state.items) {
        if (realtimeIds.has(notification.id)) {
          merged.set(notification.id, notification);
        }
      }

      state.items = Array.from(merged.values());

      state.page = 1;

      state.hasMore = Boolean(action.payload.next);

      state.hydrated = true;

      state.realtimeDuringHydration = [];
    });

    builder.addCase(fetchNotifications.rejected, (state, action) => {
      state.loading = false;

      state.error =
        (action.payload as string) ??
        action.error.message ??
        "Failed to fetch notifications";
    });

    /**
     * --------------------------------------------------------------
     * Infinite scroll
     * --------------------------------------------------------------
     */
    builder.addCase(loadMoreNotifications.pending, (state) => {
      state.loadingMore = true;
    });

    builder.addCase(loadMoreNotifications.fulfilled, (state, action) => {
      state.loadingMore = false;

      /**
       * Prevent duplicate records.
       *
       * This is particularly useful because
       * realtime notifications can overlap
       * with REST pagination.
       */
      for (const notification of action.payload.results) {
        const exists = state.items.some((item) => item.id === notification.id);

        if (!exists) {
          state.items.push(notification);
        }
      }

      state.page++;

      state.hasMore = Boolean(action.payload.next);
    });

    builder.addCase(loadMoreNotifications.rejected, (state, action) => {
      state.loadingMore = false;

      state.error =
        (action.payload as string) ??
        action.error.message ??
        "Failed to load more notifications";
    });

    /**
     * --------------------------------------------------------------
     * Unread count
     * --------------------------------------------------------------
     *
     * API is authoritative for the DB unread
     * count.
     */
    builder.addCase(fetchUnreadCount.fulfilled, (state, action) => {
      state.unreadCount = Math.max(0, action.payload.unread_count);
    });

    /**
     * --------------------------------------------------------------
     * MARK READ
     * --------------------------------------------------------------
     *
     * IMPORTANT:
     *
     * The fulfilled API action intentionally
     * does NOT mutate notification state.
     *
     * The API is the command.
     *
     * NotificationService.mark_read()
     * updates the DB/cache and, after the
     * transaction commits, the backend emits
     * notification.read through WebSocket.
     *
     * WebSocket then calls:
     *
     * notificationReadUpdated()
     */
    builder.addCase(markNotificationRead.fulfilled, () => {
      // Intentionally no Redux state mutation.
    });

    /**
     * --------------------------------------------------------------
     * MARK ALL READ
     * --------------------------------------------------------------
     *
     * Same ownership model as MARK READ.
     *
     * API command:
     *     markAllNotificationsRead()
     *
     * Backend:
     *     NotificationService
     *
     * Realtime event:
     *     notifications.read_all
     *
     * Redux mutation:
     *     markAllNotificationsReadRealtime()
     */
    builder.addCase(markAllNotificationsRead.fulfilled, () => {
      // Intentionally no Redux state mutation.
    });

    /**
     * --------------------------------------------------------------
     * DELETE
     * --------------------------------------------------------------
     *
     * We are leaving this as-is for now because
     * we have not yet established the WebSocket
     * DELETE event ownership in this phase.
     */
    builder.addCase(deleteNotification.fulfilled, (state, action) => {
      const notification = state.items.find(
        (item) => item.id === action.payload,
      );

      if (notification && !notification.is_read) {
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }

      state.items = state.items.filter((item) => item.id !== action.payload);
    });

    /**
     * --------------------------------------------------------------
     * CLEAR
     * --------------------------------------------------------------
     *
     * Leaving this under API ownership for
     * the moment because we have not yet
     * established its realtime event contract.
     */
    builder.addCase(clearNotifications.fulfilled, (state) => {
      state.items = [];

      state.unreadCount = 0;
    });
  },
});

export const {
  setConnected,
  notificationReceived,
  notificationReadUpdated,
  setUnreadCount,
  markAllNotificationsReadRealtime,
  clearNotificationState,
} = notificationSlice.actions;

export default notificationSlice.reducer;
