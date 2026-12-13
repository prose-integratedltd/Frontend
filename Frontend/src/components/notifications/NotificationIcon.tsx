import {
  BriefcaseBusiness,
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardList,
  FileText,
  Info,
  ListTodo,
  LockKeyhole,
  Mail,
  MessageCircle,
  MessageSquare,
  Package,
  Settings,
  Shield,
  Ticket,
  User,
  Warehouse,
  Clock3,
  type LucideIcon,
} from "lucide-react";

import type { NotificationIconName } from "@/features/notifications/types";

import { cn } from "@/lib/utils";

interface NotificationIconProps {
  name?: string | null;
  className?: string;
}

const iconMap: Record<NotificationIconName, LucideIcon> = {
  Job: BriefcaseBusiness,
  Ticket,
  Invoice: FileText,
  RFQ: ClipboardList,
  Asset: Package,
  Warehouse,
  Chat: MessageCircle,
  User,
  Report: BarChart3,
  Task: ListTodo,
  Comment: MessageSquare,
  Info,
  CheckCircle: CheckCircle2,
  Clock: Clock3,
  Lock: LockKeyhole,
  Shield,
  Mail,
  System: Settings,
};

function isNotificationIconName(name: string): name is NotificationIconName {
  return Object.prototype.hasOwnProperty.call(iconMap, name);
}

export function NotificationIcon({ name, className }: NotificationIconProps) {
  const Icon = name && isNotificationIconName(name) ? iconMap[name] : Bell;

  return <Icon className={cn("size-5", className)} />;
}
