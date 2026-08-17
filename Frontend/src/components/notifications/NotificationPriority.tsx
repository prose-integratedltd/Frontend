import { cn } from "@/lib/utils";

interface Props {
  priority: string;
}

export function NotificationPriority({
  priority,
}: Props) {
  return (
    <div
      className={cn(
        "w-1 self-stretch rounded-full",
        priority === "HIGH" && "bg-destructive",
        priority === "MEDIUM" && "bg-primary",
        priority === "LOW" && "bg-muted"
      )}
    />
  );
}