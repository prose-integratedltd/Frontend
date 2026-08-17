import { CheckCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { NotificationBadge } from "./NotificationBadge";

interface NotificationHeaderProps {
  unreadCount: number;
  onMarkAllRead?: () => void;
  showMarkAll?: boolean;
}

export function NotificationHeader({
  unreadCount,
  onMarkAllRead,
  showMarkAll = true,
}: NotificationHeaderProps) {
  return (
    <>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">
            Notifications
          </h3>

          <NotificationBadge
            count={unreadCount}
            className="static"
          />
        </div>

        {showMarkAll && unreadCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onMarkAllRead}
          >
            <CheckCheck className="mr-2 size-4" />
            Mark all read
          </Button>
        )}
      </div>

      <Separator />
    </>
  );
}