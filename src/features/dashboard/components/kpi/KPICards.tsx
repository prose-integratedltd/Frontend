import { memo } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { KPIMetric } from "../../types/dashboardContract";
import { formatNumber } from "../../utils/format";

const STATUS: Record<
  KPIMetric["status"],
  { border: string; label: string | null }
> = {
  normal: { border: "border-t border-t-border", label: null },
  warning: { border: "border-t-2 border-t-amber-500", label: "Needs attention" },
  critical: { border: "border-t-2 border-t-destructive", label: "Critical" },
};

const Sparkline = ({ points }: { points: number[] }) => {
  if (points.length < 2) return null;
  const w = 56;
  const h = 18;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const d = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - 2 - ((p - min) / range) * (h - 4);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg
      aria-hidden="true"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      className="shrink-0 text-muted-foreground/70"
    >
      <path
        d={d}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const KPICard = memo(
  ({ category, metrics }: { category: string; metrics: KPIMetric[] }) => {
    return (
      <section aria-label={category}>
        <h3 className="mb-3 text-sm font-semibold text-foreground">
          {category}
        </h3>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
          {metrics.map((metric) => {
            const status = STATUS[metric.status] ?? STATUS.normal;
            const showChange =
              metric.comparisonPeriod !== "Current snapshot" &&
              metric.changePct !== null;

            return (
              <div
                key={metric.id}
                className={`min-w-0 pt-2.5 ${status.border}`}
              >
                <dt
                  className="truncate text-xs text-muted-foreground"
                  title={metric.label}
                >
                  {metric.label}
                </dt>
                <dd className="mt-1 flex items-end justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
                    <span className="text-xl font-semibold tabular-nums leading-none text-foreground">
                      {typeof metric.value === "number"
                        ? formatNumber(metric.value)
                        : metric.value}
                    </span>
                    {status.label && (
                      <span className="sr-only">{status.label}</span>
                    )}
                    {metric.unit && (
                      <span className="text-xs text-muted-foreground">
                        {metric.unit}
                      </span>
                    )}
                    {showChange && (
                      <span
                        className={`inline-flex items-center text-xs font-medium tabular-nums ${
                          metric.trendDirection === "up"
                            ? "text-emerald-600 dark:text-emerald-500"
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
                        {(metric.changePct as number) > 0
                          ? `+${metric.changePct}%`
                          : `${metric.changePct}%`}
                      </span>
                    )}
                  </div>
                  {metric.sparkline && <Sparkline points={metric.sparkline} />}
                </dd>
                {metric.comparisonPeriod !== "Current snapshot" && (
                  <div className="mt-1 text-[11px] text-muted-foreground/80">
                    {metric.comparisonPeriod}
                  </div>
                )}
              </div>
            );
          })}
        </dl>
      </section>
    );
  },
);

KPICard.displayName = "KPICard";
