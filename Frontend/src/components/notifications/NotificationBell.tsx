import { Bell, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAppSelector } from "@/store/hooks";
import { cn } from "@/lib/utils";
import {
  selectNotificationConnected,
  selectUnreadCount,
} from "@/features/notifications/notificationSelector";

interface NotificationBellProps {
  onClick?: () => void;
  className?: string;
}

export function NotificationBell({
  onClick,
  className,
}: NotificationBellProps) {
  const unreadCount = useAppSelector(selectUnreadCount);
  const connected = useAppSelector(selectNotificationConnected);

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="relative h-8 w-8 rounded-lg border-border"
              onClick={onClick}
            >
              <Bell className="h-3.5 w-3.5" />
              <span className="sr-only">Notifications</span>

              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px]"
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Badge>
              )}
            </Button>
          </TooltipTrigger>

          <TooltipContent side="bottom" className="rounded-lg text-xs">
            {connected ? "Notifications connected" : "Notifications offline"}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Connection Indicator */}
      <div className="absolute bottom-0 right-0 translate-x-1/3 translate-y-1/3 rounded-full bg-background p-0.5">
        {connected ? (
          <Wifi className="h-2.5 w-2.5 text-green-500" />
        ) : (
          <WifiOff className="h-2.5 w-2.5 text-muted-foreground" />
        )}
      </div>
    </div>
  );
}