import { memo } from "react";
import type { DashboardResponse } from "../../types/dashboardContract";
import { KPICard } from "./KPICards";

export const KPIGrid = memo(({ data }: { data: DashboardResponse }) => {
  const groupedMetrics = Object.values(data?.summary ?? {}).reduce<
    Record<string, (typeof data.summary)[string][]>
  >((groups, metric) => {
    (groups[metric.category] ??= []).push(metric);
    return groups;
  }, {});
  const groups = Object.entries(groupedMetrics);

  if (groups.length === 0) {
    return (
      <div className="py-6 text-center text-sm text-muted-foreground">
        KPI summary is unavailable.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-8 xl:grid-cols-2">
      {groups.map(([category, metrics]) => (
        <KPICard key={category} category={category} metrics={metrics} />
      ))}
    </div>
  );
});

KPIGrid.displayName = "KPIGrid";
