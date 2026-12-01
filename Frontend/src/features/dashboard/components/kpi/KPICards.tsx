import { memo } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { KPIMetric } from "../../types/dashboardContract";

export const KPICard = memo(
  ({ category, metrics }: { category: string; metrics: KPIMetric[] }) => {
    return (
      <Card className="rounded-lg">
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-xs font-bold uppercase tracking-wider text-primary">
            {category}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 p-3 pt-1 sm:grid-cols-3">
          {metrics.map((metric) => (
            <div
              key={metric.id}
              className={`min-w-0 border-l-2 pl-2 ${
                metric.status === "critical"
                  ? "border-destructive"
                  : metric.status === "warning"
                    ? "border-amber-500"
                    : "border-border"
              }`}
            >
              <div className="text-[10px] font-medium uppercase leading-tight text-muted-foreground">
                {metric.label}
              </div>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-lg font-bold tracking-tight text-foreground">
                  {metric.value}
                </span>
                {metric.unit && (
                  <span className="text-[10px] font-normal text-muted-foreground">
                    {metric.unit}
                  </span>
                )}
                {metric.comparisonPeriod !== "Current snapshot" &&
                  metric.changePct !== null && (
                    <span
                      className={`inline-flex items-center text-[10px] font-semibold ${
                        metric.trendDirection === "up"
                          ? "text-emerald-600"
                          : metric.trendDirection === "down"
                            ? "text-destructive"
                            : "text-muted-foreground"
                      }`}
                    >
                      {metric.trendDirection === "up" && (
                        <ArrowUpRight className="mr-0.5 h-3 w-3" />
                      )}
                      {metric.trendDirection === "down" && (
                        <ArrowDownRight className="mr-0.5 h-3 w-3" />
                      )}
                      {metric.changePct > 0
                        ? `+${metric.changePct}%`
                        : `${metric.changePct}%`}
                    </span>
                  )}
              </div>
              {metric.comparisonPeriod !== "Current snapshot" && (
                <div className="text-[9px] text-muted-foreground/70">
                  {metric.comparisonPeriod}
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    );
  },
);

KPICard.displayName = "KPICard";
