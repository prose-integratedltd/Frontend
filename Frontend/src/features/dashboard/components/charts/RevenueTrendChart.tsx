import { memo } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

import type { DashboardResponse } from "../../types/dashboardContract";

const createChartConfig = (currency: string) =>
  ({
    revenue: {
      label: `Paid Revenue (${currency})`,
      color: "#2563eb",
    },
  }) satisfies ChartConfig;

export const RevenueTrendChart = memo(
  ({ data }: { data: DashboardResponse }) => {
    return (
      <ChartContainer
        config={createChartConfig(data.meta.operating_currency)}
        className="h-64 w-full"
      >
        <AreaChart
          accessibilityLayer
          data={data.charts.revenue_trend}
          margin={{
            left: 12,
            right: 12,
            top: 12,
          }}
        >
          <CartesianGrid vertical={false} />

          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
          />

          <YAxis tickLine={false} axisLine={false} tickMargin={8} />

          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent indicator="dot" />}
          />

          <Area
            dataKey="revenue"
            type="monotone"
            fill="var(--color-revenue)"
            fillOpacity={0.2}
            stroke="var(--color-revenue)"
            strokeWidth={2}
          />
        </AreaChart>
      </ChartContainer>
    );
  },
);

RevenueTrendChart.displayName = "RevenueTrendChart";
