import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    info: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
  },
}));

import { toast } from "sonner";
import { store } from "@/store";
import { clearNotificationState } from "@/features/notifications/notificationSlice";
import NotificationSocket from "./NotificationSocket";

class MockWebSocket {
  static OPEN = 1;
  static CONNECTING = 0;
  static CLOSED = 3;
  static latest: MockWebSocket;

  readyState = MockWebSocket.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  url: string;

  constructor(url: string) {
    this.url = url;
    MockWebSocket.latest = this;
  }

  open() {
    this.readyState = MockWebSocket.OPEN;
    this.onopen?.(new Event("open"));
  }

  send(data: unknown) {
    this.onmessage?.({ data: JSON.stringify(data) } as MessageEvent);
  }

  close() {
    this.readyState = MockWebSocket.CLOSED;
  }
}

describe("NotificationSocket", () => {
  const playNotificationSound = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    vi.stubGlobal("WebSocket", MockWebSocket);
    vi.stubGlobal(
      "Audio",
      class {
        currentTime = 0;
        play = playNotificationSound;
      },
    );
    vi.clearAllMocks();
    store.dispatch(clearNotificationState());
  });

  afterEach(() => {
    NotificationSocket.disconnect();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("uses the frontend origin for the notification socket when no URL is configured", async () => {
    vi.stubEnv("VITE_WS_URL", "");

    const connecting = NotificationSocket.connect(store.dispatch);
    const socket = MockWebSocket.latest;

    expect(socket.url).toBe("ws://localhost:3000/ws/notifications/");
    socket.open();
    await connecting;
  });

  it("toasts new notifications and updates unread state", async () => {
    const connecting = NotificationSocket.connect(store.dispatch);
    const socket = MockWebSocket.latest;
    socket.open();
    await connecting;

    socket.send({
      event: "notification.created",
      data: {
        notification: {
          id: 101,
          notification_type: "task_assigned",
          title: "New Task Assigned",
          message: "You have been assigned a task.",
          level: "info",
          priority: "medium",
          icon: "Task",
          action_url: "/tasks/1/",
          metadata: {},
          is_read: false,
          read_at: null,
          created_at: "2026-12-01T10:00:00Z",
        },
      },
    });
    socket.send({
      event: "notification.created",
      data: {
        notification: {
          id: 102,
          notification_type: "task_in_progress",
          title: "Task In Progress",
          message: "The assignee started the task.",
          level: "success",
          priority: "medium",
          icon: "CheckCircle",
          action_url: "/tasks/1/",
          metadata: {},
          is_read: false,
          read_at: null,
          created_at: "2026-12-01T10:01:00Z",
        },
      },
    });

    expect(toast.info).toHaveBeenCalledWith("New Task Assigned", {
      description: "You have been assigned a task.",
    });
    expect(toast.success).toHaveBeenCalledWith("Task In Progress", {
      description: "The assignee started the task.",
    });
    expect(store.getState().notification.unreadCount).toBe(2);
    expect(store.getState().notification.items.map(({ id }) => id)).toEqual([
      102, 101,
    ]);
    expect(playNotificationSound).toHaveBeenCalledTimes(2);
  });
});
