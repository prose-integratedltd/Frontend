import {
  BriefcaseBusiness,
  FileText,
  User,
  ClipboardList,
  BarChart3,
  Bell,
} from "lucide-react";

import type { NotificationIconName } from "@/features/notifications/types";

import { cn } from "@/lib/utils";

interface NotificationIconProps {
  name?: NotificationIconName;

  className?: string;
}

const iconMap: Record<
  NotificationIconName,
  React.ComponentType<{
    className?: string;
  }>
> = {
  Job: BriefcaseBusiness,

  Invoice: FileText,

  User: User,

  RFQ: ClipboardList,

  Report: BarChart3,
};

export function NotificationIcon({ name, className }: NotificationIconProps) {
  const Icon = name ? iconMap[name] : Bell;

  return <Icon className={cn("size-5", className)} />;
}
