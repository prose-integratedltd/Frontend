import { memo } from "react";
import type { DashboardResponse } from "../../types/dashboardContract";
import { KPICard } from "./KPICards";

export const KPIGrid = memo(({ data }: { data: DashboardResponse }) => {
  const metrics = Object.values(data.summary);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2">
      {metrics.map((metric) => (
        <KPICard key={metric.id} metric={metric} />
      ))}
    </div>
  );
});

KPIGrid.displayName = "KPIGrid";
