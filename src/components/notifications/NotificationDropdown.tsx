import { CheckCheck, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";

import { ScrollArea } from "@/components/ui/scroll-area";

import { Separator } from "@/components/ui/separator";

import { useNavigate } from "react-router-dom";

import { useMemo } from "react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import { selectLatestNotifications } from "@/features/notifications/notificationSelector";

import {
  markNotificationRead,
  markAllNotificationsRead,
} from "@/features/notifications/notificationThunk";

import { NotificationItem } from "./NotificationItem";

interface NotificationsDropdownProps {
  onClose?: () => void;
}

export function NotificationsDropdown({ onClose }: NotificationsDropdownProps) {
  const dispatch = useAppDispatch();

  const navigate = useNavigate();

  const latestNotificationsSelector = useMemo(
    () => selectLatestNotifications(10),
    [],
  );

  const notifications = useAppSelector(latestNotificationsSelector);

  const handleNotificationClick = (
    id: number,
    actionUrl?: string | null,
    isRead?: boolean,
  ) => {
    if (!isRead) {
      dispatch(markNotificationRead(id));
    }

    if (actionUrl) {
      navigate(actionUrl);

      onClose?.();
    }
  };

  return (
    <div>
      {/* Header */}

      <div className="flex items-center justify-between p-4">
        <div>
          <h3 className="font-semibold">Notifications</h3>

          <p className="text-sm text-muted-foreground">Latest updates</p>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            dispatch(markAllNotificationsRead());
          }}
        >
          <CheckCheck className="size-4" />
        </Button>
      </div>

      <Separator />

      {/* List */}

      <ScrollArea className="h-[420px]">
        <div className="divide-y ">
          {notifications.length === 0 ? (
            <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
              No notifications
            </div>
          ) : (
            notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onClick={() => {
                  handleNotificationClick(
                    notification.id,

                    notification.action_url,

                    notification.is_read,
                  );
                }}
              />
            ))
          )}
        </div>
      </ScrollArea>

      <Separator />

      {/* Footer */}

      <div
        className="
p-3
"
      >
        <Button
          variant="ghost"
          className="
w-full
justify-between
"
          onClick={() => {
            navigate("/notifications");

            onClose?.();
          }}
        >
          View all notifications
          <ExternalLink
            className="
size-4
"
          />
        </Button>
      </div>
    </div>
  );
}
