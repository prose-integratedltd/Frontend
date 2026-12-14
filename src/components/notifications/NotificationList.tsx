import type { ForwardedRef } from "react";

import { Loader2 } from "lucide-react";

import { ScrollArea } from "@/components/ui/scroll-area";

import type { Notification } from "@/features/notifications/types";

import { NotificationEmpty } from "./NotificationEmpty";
import { NotificationItem } from "./NotificationItem";
import { NotificationSkeleton } from "./NotificationSkeleton";

interface NotificationListProps {
  notifications: Notification[];

  loading?: boolean;

  hasMore?: boolean;

  loadingMore?: boolean;

  loadMoreRef?: ForwardedRef<HTMLDivElement>;

  onNotificationClick?: (notification: Notification) => void;
}

export function NotificationList({
  notifications,
  loading = false,
  hasMore = false,
  loadingMore = false,
  loadMoreRef,
  onNotificationClick,
}: NotificationListProps) {
  if (loading) {
    return <NotificationSkeleton />;
  }

  if (notifications.length === 0) {
    return <NotificationEmpty />;
  }

  return (
    <ScrollArea className="flex-1">
      <div className="space-y-2">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onClick={() => onNotificationClick?.(notification)}
          />
        ))}

        {hasMore && (
          <div
            ref={loadMoreRef}
            className="flex h-16 items-center justify-center"
          >
            {loadingMore && (
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            )}
          </div>
        )}

        {!hasMore && (
          <div className="py-6 text-center text-sm text-muted-foreground">
            You're all caught up.
          </div>
        )}
      </div>
    </ScrollArea>
  );
}