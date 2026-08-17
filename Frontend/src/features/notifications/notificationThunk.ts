import { createAsyncThunk } from "@reduxjs/toolkit";

import NotificationService, {
  type NotificationQueryParams,
} from "@/lib/services/notification.service";

/**
 * Fetch notification list
 */
export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",

  async (params: NotificationQueryParams = {}, thunkAPI) => {
    try {
      return await NotificationService.fetchNotifications(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  },
);

/**
 * Load next notification page
 *
 * Used by infinite scrolling
 */
export const loadMoreNotifications = createAsyncThunk(
  "notifications/loadMoreNotifications",

  async (params: NotificationQueryParams, thunkAPI) => {
    try {
      return await NotificationService.fetchNotifications(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  },
);

/**
 * Fetch single notification
 */
export const fetchNotification = createAsyncThunk(
  "notifications/fetchNotification",

  async (id: number, thunkAPI) => {
    try {
      return await NotificationService.fetchNotification(id);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  },
);

/**
 * Fetch unread count
 */
export const fetchUnreadCount = createAsyncThunk(
  "notifications/fetchUnreadCount",

  async (_, thunkAPI) => {
    try {
      return await NotificationService.fetchUnreadCount();
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  },
);

/**
 * Mark notification read
 */
export const markNotificationRead = createAsyncThunk(
  "notifications/markNotificationRead",

  async (id: number, thunkAPI) => {
    try {
      await NotificationService.markRead(id);

      return id;
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  },
);

/**
 * Mark all read
 */
export const markAllNotificationsRead = createAsyncThunk(
  "notifications/markAllNotificationsRead",

  async (_, thunkAPI) => {
    try {
      await NotificationService.markAllRead();

      return true;
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  },
);

/**
 * Delete notification
 */
export const deleteNotification = createAsyncThunk(
  "notifications/deleteNotification",

  async (id: number, thunkAPI) => {
    try {
      await NotificationService.delete(id);

      return id;
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  },
);

/**
 * Clear all
 */
export const clearNotifications = createAsyncThunk(
  "notifications/clearNotifications",

  async (_, thunkAPI) => {
    try {
      await NotificationService.clear();

      return true;
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  },
);
