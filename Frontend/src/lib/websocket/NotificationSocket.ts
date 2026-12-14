import type { AppDispatch } from "@/store";
import type {
  Notification,
  NotificationSocketEvent,
} from "@/features/notifications/types";
import notificationSound from "@/assets/notification.mp3";
import { toast } from "sonner";
import {
  notificationReadUpdated,
  notificationReceived,
  setConnected,
  markAllNotificationsReadRealtime,
} from "@/features/notifications/notificationSlice";

class NotificationSocket {
  private socket: WebSocket | null = null;
  private dispatch: AppDispatch | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 10;
  private readonly reconnectDelay = 3000;
  private isConnecting = false;
  private notificationAudio: HTMLAudioElement | null = null;

  async connect(dispatch: AppDispatch): Promise<void> {
    this.dispatch = dispatch;

    // 1. Prevent multiple concurrent connection logic runs
    if (this.socket?.readyState === WebSocket.OPEN) {
      return;
    }

    if (this.socket?.readyState === WebSocket.CONNECTING || this.isConnecting) {
      await this.waitForConnection();
      return;
    }

    this.isConnecting = true;

    // Clear lingering reconnect timers
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    return new Promise<void>((resolve, reject) => {
      try {
        const configuredWsUrl = import.meta.env.VITE_WS_URL;
        const wsBaseUrl = configuredWsUrl
          ? configuredWsUrl.replace(/^http/, "ws")
          : `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}`;
        const wsUrl = `${wsBaseUrl.replace(/\/$/, "")}/ws/notifications/`;
        this.socket = new WebSocket(wsUrl);

        const socket = this.socket;

        socket.onopen = () => {
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          this.dispatch?.(setConnected(true));
          console.log("Notification websocket connected");
          resolve();
        };

        socket.onmessage = (event) => {
          try {
            const data: unknown = JSON.parse(event.data);
            this.handleMessage(data);
          } catch (error) {
            console.error("Notification websocket parse error", error);
          }
        };

        socket.onerror = (error) => {
          console.error("Notification websocket error", error);
          if (this.isConnecting) {
            this.isConnecting = false;
            reject(new Error("Unable to connect to notification websocket."));
          }
        };

        socket.onclose = () => {
          this.isConnecting = false;
          this.dispatch?.(setConnected(false));
          this.socket = null;
          this.scheduleReconnect();
        };
      } catch (err) {
        this.isConnecting = false;
        reject(err);
      }
    });
  }

  private waitForConnection(): Promise<void> {
    return new Promise((resolve, reject) => {
      const checkInterval = setInterval(() => {
        if (this.socket?.readyState === WebSocket.OPEN) {
          clearInterval(checkInterval);
          resolve();
        } else if (
          !this.socket ||
          this.socket.readyState === WebSocket.CLOSED
        ) {
          clearInterval(checkInterval);
          reject(new Error("Notification websocket connection failed."));
        }
      }, 100);
    });
  }

  private handleMessage(data: unknown) {
    if (!this.isSocketEvent(data)) {
      console.warn("Unknown notification websocket message", data);
      return;
    }

    switch (data.event) {
      case "connection.established":
        console.log("Notification socket ready");
        break;

      case "notification.created":
        this.handleNotificationCreated(data.data.notification);
        break;

      case "notification.read":
        this.dispatch?.(
          notificationReadUpdated({
            id: data.data.notification_id,
            is_read: true,
          }),
        );
        break;

      case "notification.unread":
        this.dispatch?.(
          notificationReadUpdated({
            id: data.data.notification_id,
            is_read: false,
          }),
        );
        break;

      case "notifications.read_all":
        this.dispatch?.(markAllNotificationsReadRealtime());
        break;

      case "connection.closed":
        this.dispatch?.(setConnected(false));
        break;

      case "connection.error":
        console.error("Notification websocket error:", data.data.message);
        break;
    }
  }

  private handleNotificationCreated(notification: Notification) {
    this.dispatch?.(notificationReceived(notification));
    this.playNotificationSound();

    const options = { description: notification.message };
    switch (notification.level) {
      case "success":
        toast.success(notification.title, options);
        break;
      case "warning":
        toast.warning(notification.title, options);
        break;
      case "error":
        toast.error(notification.title, options);
        break;
      default:
        toast.info(notification.title, options);
    }
  }

  private playNotificationSound() {
    if (typeof Audio === "undefined") {
      return;
    }

    this.notificationAudio ??= new Audio(notificationSound);
    this.notificationAudio.currentTime = 0;
    void this.notificationAudio.play().catch(() => {
      // Browsers can block audio until the user interacts with the page.
    });
  }

  private isSocketEvent(data: unknown): data is NotificationSocketEvent {
    if (typeof data !== "object" || data === null || !("event" in data)) {
      return false;
    }

    return typeof (data as NotificationSocketEvent).event === "string";
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error("Notification websocket reconnect limit reached");
      return;
    }

    if (this.reconnectTimer) {
      return;
    }

    this.reconnectAttempts++;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;

      if (this.dispatch) {
        this.connect(this.dispatch).catch((error) => {
          console.error("Notification websocket reconnect failed", error);
        });
      }
    }, this.reconnectDelay);
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.socket) {
      this.socket.onclose = null;
      this.socket.close();
      this.socket = null;
    }

    this.dispatch = null;
    this.reconnectAttempts = 0;
    this.isConnecting = false;
  }
}

export default new NotificationSocket();
