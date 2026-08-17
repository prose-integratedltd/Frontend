import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { NotificationBell } from "./NotificationBell";
import { NotificationsDropdown } from "./NotificationDropdown";

export function NotificationMenu() {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div>
          <NotificationBell />
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 align-end" align="end">
        <NotificationsDropdown onClose={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}