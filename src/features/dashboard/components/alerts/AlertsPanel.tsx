import { memo, useMemo } from "react";

import {
  AlertCircle,
  Clock,
  FileWarning,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AlertItem, DashboardResponse } from "../../types/dashboardContract";
import { formatDateTime, humanize } from "../../utils/format";

const getCategoryIcon = (category: AlertItem["category"], className: string) => {
  switch (category) {
    case "SLA_VIOLATION":
    case "OVERDUE_RFQ":
    case "OVERDUE_TICKET":
      return <Clock className={className} />;
    case "UNINVOICED_JOB":
      return <FileWarning className={className} />;
    case "DELAYED_DELIVERY":
      return <Truck className={className} />;
    case "MAINTENANCE_DUE":
      return <Wrench className={className} />;
    default:
      return <AlertCircle className={className} />;
  }
};

export const AlertsPanel = memo(({ data }: { data: DashboardResponse }) => {
  // Critical alerts first; order is otherwise preserved.
  const alerts = useMemo(
    () =>
      [...(data.alerts ?? [])].sort(
        (a, b) =>
          Number(b.priority === "CRITICAL") - Number(a.priority === "CRITICAL"),
      ),
    [data.alerts],
  );

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-1 py-10 text-center">
        <ShieldCheck className="h-6 w-6 text-muted-foreground/60" />
        <p className="text-sm font-medium">No active alerts</p>
        <p className="text-xs text-muted-foreground">
          Nothing in operations needs attention right now.
        </p>
      </div>
    );
  }

  return (
    <ul className="max-h-[26rem] space-y-2 overflow-y-auto pr-1">
      {alerts.map((alert) => {
        const critical = alert.priority === "CRITICAL";
        return (
          <li
            key={alert.id}
            className={`rounded-md border border-l-4 p-3 ${
              critical
                ? "border-l-destructive bg-destructive/5"
                : "border-l-amber-500"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {getCategoryIcon(
                alert.category,
                `mt-0.5 h-4 w-4 shrink-0 ${
                  critical ? "text-destructive" : "text-amber-600"
                }`,
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium leading-snug">
                    {alert.title}
                  </p>
                  <Badge
                    variant="outline"
                    className={`shrink-0 rounded-md px-1.5 py-0 text-[11px] font-medium ${
                      critical
                        ? "border-destructive/40 bg-destructive/10 text-destructive"
                        : "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                    }`}
                  >
                    {humanize(alert.priority)}
                  </Badge>
                </div>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {alert.description}
                </p>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>
                    {humanize(alert.category)}, logged{" "}
                    {formatDateTime(alert.created_at, alert.created_at)}
                  </span>
                  {alert.action_url && (
                    <a
                      href={alert.action_url}
                      className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      View item
                    </a>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
});

AlertsPanel.displayName = "AlertsPanel";
