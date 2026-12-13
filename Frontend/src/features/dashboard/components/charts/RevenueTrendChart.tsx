import { memo, useMemo } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

import type { DashboardResponse } from "../../types/dashboardContract";
import {
  formatCompact,
  formatCurrency,
  formatNumber,
  formatShortDate,
} from "../../utils/format";

const createChartConfig = (currency: string) =>
  ({
    revenue: {
      label: `Paid revenue (${currency})`,
      color: "#0f766e",
    },
  }) satisfies ChartConfig;

export const RevenueTrendChart = memo(
  ({ data }: { data: DashboardResponse }) => {
    const series = useMemo(
      () => data.charts.revenue_trend ?? [],
      [data.charts.revenue_trend],
    );
    const currency = data.meta.operating_currency;
    const config = useMemo(() => createChartConfig(currency), [currency]);

    const totals = useMemo(
      () =>
        series.reduce(
          (acc, p) => ({
            revenue: acc.revenue + (p.revenue ?? 0),
            jobs: acc.jobs + (p.jobs_completed ?? 0),
          }),
          { revenue: 0, jobs: 0 },
        ),
      [series],
    );

    if (series.length === 0) {
      return (
        <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
          No paid revenue in the selected period.
        </div>
      );
    }

    return (
      <div>
        <div className="mb-4 flex flex-wrap gap-x-8 gap-y-1">
          <div>
            <div className="text-xs text-muted-foreground">Paid in period</div>
            <div className="text-base font-semibold tabular-nums">
              {formatCurrency(totals.revenue, currency)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Jobs completed</div>
            <div className="text-base font-semibold tabular-nums">
              {formatNumber(totals.jobs)}
            </div>
          </div>
        </div>

        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          <AreaChart
            accessibilityLayer
            data={series}
            margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />

            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={28}
              tickFormatter={(v: string) => formatShortDate(v, v)}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={48}
              tickFormatter={(v: number) => formatCompact(v)}
            />

            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(v) => formatShortDate(String(v), String(v))}
                />
              }
            />

            <Area
              dataKey="revenue"
              type="monotone"
              fill="var(--color-revenue)"
              fillOpacity={0.12}
              stroke="var(--color-revenue)"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      </div>
    );
  },
);

RevenueTrendChart.displayName = "RevenueTrendChart";
