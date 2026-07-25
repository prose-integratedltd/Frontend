import { Activity, Clock } from "lucide-react";
import { memo } from "react";
import type { DashboardResponse } from "../../types/dashboardContract";

export const AuditActivityFeed = memo(
  ({ data }: { data: DashboardResponse }) => {
    return (
      <div className="space-y-2 text-xs">
        {data.activities.map((act) => (
          <div
            key={act.id}
            className="flex items-start justify-between border-b border-border/40 pb-1.5"
          >
            <div className="flex items-center gap-2">
              <Activity className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span className="font-bold">{act.actor}</span>
              <span className="text-muted-foreground">{act.action}</span>
              <span className="text-primary font-bold">{act.id}</span>
              <span className="text-muted-foreground/80">
                - {act.description}
              </span>
            </div>
            <div className="flex items-center text-[10px] text-muted-foreground/70 shrink-0">
              <Clock className="h-3 w-3 mr-1" />
              {act.timestamp}
            </div>
          </div>
        ))}
      </div>
    );
  },
);

AuditActivityFeed.displayName = "AuditActivityFeed";
