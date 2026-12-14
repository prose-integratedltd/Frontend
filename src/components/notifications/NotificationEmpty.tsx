import { Bell } from "lucide-react";

export function NotificationEmpty() {
  return (
    <div className="flex h-72 flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
        <Bell className="size-7 text-muted-foreground" />
      </div>

      <div>
        <h3 className="font-semibold">
          You're all caught up
        </h3>

        <p className="mt-1 text-sm text-muted-foreground">
          You don't have any notifications right now.
        </p>
      </div>
    </div>
  );
}