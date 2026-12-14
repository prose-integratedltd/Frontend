export type NotificationIconName =
  | "Job"
  | "Ticket"
  | "Invoice"
  | "RFQ"
  | "Asset"
  | "Warehouse"
  | "Chat"
  | "User"
  | "Report"
  | "Task"
  | "Comment"
  | "Info"
  | "CheckCircle"
  | "Clock"
  | "Lock"
  | "Shield"
  | "Mail"
  | "System";

export type NotificationLevel = "info" | "success" | "warning" | "error";

export type NotificationPriority = "low" | "medium" | "high" | "critical";

export interface NotificationActor {
  id: number;
  full_name: string;
}

export interface Notification {
  id: number;

  notification_type: string;

  title: string;

  message: string;

  level: NotificationLevel;

  priority: NotificationPriority;

  action_url?: string | null;

  metadata: Record<string, unknown>;

  is_read: boolean;

  read_at?: string | null;

  created_at: string;

  actor?: NotificationActor | null;
  icon?: NotificationIconName | null;
}

export interface NotificationState {
  items: Notification[];

  unreadCount: number;

  loading: boolean;

  loadingMore: boolean;

  page: number;

  pageSize: number;

  hasMore: boolean;

  error: string | null;

  connected: boolean;
  hydrated: boolean;
  realtimeDuringHydration: number[];
}
export interface NotificationCreatedEvent {
  event: "notification.created";
  data: { notification: Notification };
}

export interface NotificationReadEvent {
  event: "notification.read";
  data: { notification_id: number };
}

export interface NotificationDeletedEvent {
  event: "notification.deleted";
  data: { notification_id: number };
}

export interface NotificationUnreadEvent {
  event: "notification.unread";

  timestamp: string;

  data: {
    notification_id: number;
    is_read: false;
  };
}

export interface NotificationsReadAllEvent {
  event: "notifications.read_all";

  timestamp: string;

  data: Record<string, never>;
}

export interface ConnectionEstablishedEvent {
  event: "connection.established";
}

export interface ConnectionClosedEvent {
  event: "connection.closed";
}

export interface ConnectionErrorEvent {
  event: "connection.error";
  data: { message: string };
}
export type NotificationSocketEvent =
  | NotificationCreatedEvent
  | NotificationReadEvent
  | NotificationUnreadEvent
  | NotificationsReadAllEvent
  | NotificationDeletedEvent
  | ConnectionEstablishedEvent
  | ConnectionClosedEvent
  | ConnectionErrorEvent;

export interface NotificationListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Notification[];
}

export type NotificationFilter =
  | "all"
  | "unread"
  | "read"
  | "jobs"
  | "invoices"
  | "system";

export type NotificationSort = "newest" | "oldest" | "priority";

export interface ReadAllResponse {
  status: string;
  updated?: number;
}
