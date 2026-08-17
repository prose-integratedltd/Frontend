import { API } from "@/api";
import type {
  Notification,
  NotificationListResponse,
  ReadAllResponse,
} from "@/features/notifications/types";

export interface NotificationQueryParams {
  page?: number;

  pageSize?: number;

  search?: string;

  filter?: "all" | "unread" | "read" | "jobs" | "invoices" | "system";

  sort?: "newest" | "oldest" | "priority";
}

class NotificationService {
  /**
   * Fetch notifications
   *
   * Supports:
   * - Pagination
   * - Search
   * - Filtering
   * - Sorting
   */
  async fetchNotifications(
    params: NotificationQueryParams = {},
  ): Promise<NotificationListResponse> {
    const {
      page = 1,
      pageSize = 20,
      search = "",
      filter = "all",
      sort = "newest",
    } = params;

    const response = await API.get<NotificationListResponse>(
      "/notifications/",
      {
        params: {
          page,

          page_size: pageSize,

          ...(search && {
            search,
          }),

          ...(filter !== "all" && {
            filter,
          }),

          sort,
        },
      },
    );

    return response.data;
  }

  /**
   * Fetch single notification
   */
  async fetchNotification(id: number): Promise<Notification> {
    const response = await API.get<Notification>(`/notifications/${id}/`);

    return response.data;
  }

  /**
   * Fetch unread count
   */
  async fetchUnreadCount(): Promise<{
    unread_count: number;
  }> {
    const response = await API.get("/notifications/unread-count/");

    return response.data;
  }

  /**
   * Mark notification read
   */
  async markRead(id: number): Promise<void> {
    await API.patch(`/notifications/${id}/read/`);
  }

  /**
   * Mark all notifications read
   */
 async markAllRead(): Promise<ReadAllResponse> {
  const response = await API.post<ReadAllResponse>(
    "/notifications/read-all/",
  );

  return response.data;
}

  /**
   * Delete notification
   */
  async delete(id: number): Promise<void> {
    await API.delete(`/notifications/${id}/`);
  }

  /**
   * Clear notifications
   */
  async clear(): Promise<void> {
    await API.delete("/notifications/clear/");
  }
}

export default new NotificationService();
