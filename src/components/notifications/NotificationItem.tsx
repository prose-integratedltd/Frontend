import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

import type { Notification } from "@/features/notifications/types";
import { NotificationIcon } from "./NotificationIcon";

interface NotificationItemProps {
  notification: Notification;
  onClick?: () => void;
  className?: string;
}

export function NotificationItem({
  notification,
  onClick,
  className,
}: NotificationItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full gap-3 p-4 text-left transition hover:bg-muted/50",
        !notification.is_read && "bg-muted/40",
        className,
      )}
    >
      <div
        className="
          flex
          size-10
          items-center
          justify-center
          rounded-full
          bg-primary/10
        "
      >
        <NotificationIcon name={notification.icon} />
      </div>

      <div className="flex flex-1 flex-col gap-1">
        <div className="flex justify-between gap-2">
          <p
            className={cn("text-sm", !notification.is_read && "font-semibold")}
          >
            {notification.title}
          </p>

          {!notification.is_read && (
            <span className="size-2 rounded-full bg-primary" />
          )}
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground">
          {notification.message}
        </p>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>
            {formatDistanceToNow(new Date(notification.created_at), {
              addSuffix: true,
            })}
          </span>

          <span>•</span>

          <span>{notification.priority}</span>
        </div>
      </div>
    </button>
  );
}
