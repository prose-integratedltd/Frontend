import {
  Briefcase,
  ClipboardList,
  FileText,
  Receipt,
  Ticket,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { memo } from "react";
import type {
  ActivityFeedItem,
  DashboardResponse,
} from "../../types/dashboardContract";
import { formatDateTime } from "../../utils/format";

const ENTITY_ICON: Record<ActivityFeedItem["entity_type"], LucideIcon> = {
  JOB: Briefcase,
  DOCUMENT: FileText,
  RFQ: ClipboardList,
  TICKET: Ticket,
  ASSET: Truck,
  INVOICE: Receipt,
};

export const AuditActivityFeed = memo(
  ({ data }: { data: DashboardResponse }) => {
    const activities = data.activities ?? [];

    if (activities.length === 0) {
      return (
        <div className="py-8 text-center text-sm text-muted-foreground">
          No recent activity to show.
        </div>
      );
    }

    return (
      <ul className="divide-y divide-border/60">
        {activities.map((act) => {
          const Icon = ENTITY_ICON[act.entity_type] ?? Briefcase;
          return (
            <li
              key={`${act.id}-${act.timestamp}`}
              className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <Icon className="h-3.5 w-3.5" />
              </span>

              <div className="min-w-0 flex-1 text-sm">
                <p className="leading-snug">
                  <span className="font-medium">{act.actor}</span>{" "}
                  <span className="text-muted-foreground">{act.action}</span>{" "}
                  <span className="font-medium text-primary">{act.id}</span>
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {act.description}
                </p>
              </div>

              <time className="shrink-0 pt-0.5 text-xs tabular-nums text-muted-foreground">
                {formatDateTime(act.timestamp, act.timestamp)}
              </time>
            </li>
          );
        })}
      </ul>
    );
  },
);

AuditActivityFeed.displayName = "AuditActivityFeed";
