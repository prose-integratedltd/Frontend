import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface NotificationBadgeProps {
  count: number;
  max?: number;
  className?: string;
}

export function NotificationBadge({
  count,
  max = 99,
  className,
}: NotificationBadgeProps) {
  if (count <= 0) return null;

  const display = count > max ? `${max}+` : count;

  return (
    <Badge
      variant="destructive"
      className={cn(
        "absolute -right-1 -top-1",
        "min-w-5 h-5 rounded-full",
        "px-1",
        "flex items-center justify-center",
        "text-[10px] font-semibold leading-none",
        "pointer-events-none",
        className
      )}
    >
      {display}
    </Badge>
  );
}