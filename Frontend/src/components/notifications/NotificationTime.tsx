import { formatDistanceToNow } from "date-fns";

interface Props {
  value: string;
}

export function NotificationTime({
  value,
}: Props) {
  return (
    <span className="text-xs text-muted-foreground">
      {formatDistanceToNow(new Date(value), {
        addSuffix: true,
      })}
    </span>
  );
}