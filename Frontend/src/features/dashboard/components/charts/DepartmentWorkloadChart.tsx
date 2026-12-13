import { memo, useMemo } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import type { DashboardResponse } from "../../types/dashboardContract";

const chartConfig = {
  active_jobs: {
    label: "Active jobs",
    color: "#0f766e",
  },
} satisfies ChartConfig;

const ROW_HEIGHT = 36;

export const DepartmentWorkloadChart = memo(
  ({ data }: { data: DashboardResponse }) => {
    const rows = useMemo(
      () =>
        [...(data.charts.department_workload ?? [])].sort(
          (a, b) => b.active_jobs - a.active_jobs,
        ),
      [data.charts.department_workload],
    );

    if (rows.length === 0) {
      return (
        <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
          No active jobs in any department.
        </div>
      );
    }

    return (
      <ChartContainer
        config={chartConfig}
        className="aspect-auto w-full"
        style={{ height: Math.max(180, rows.length * ROW_HEIGHT + 16) }}
      >
        <BarChart
          accessibilityLayer
          data={rows}
          layout="vertical"
          margin={{ left: 0, right: 28, top: 4, bottom: 4 }}
        >
          <CartesianGrid horizontal={false} strokeDasharray="3 3" />

          <XAxis type="number" hide />

          <YAxis
            dataKey="department"
            type="category"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={76}
            interval={0}
          />

          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent indicator="line" />}
          />

          <Bar
            dataKey="active_jobs"
            fill="var(--color-active_jobs)"
            radius={[0, 4, 4, 0]}
            maxBarSize={18}
            isAnimationActive={false}
          >
            <LabelList
              dataKey="active_jobs"
              position="right"
              offset={8}
              className="fill-foreground text-xs tabular-nums"
            />
          </Bar>
        </BarChart>
      </ChartContainer>
    );
  },
);

DepartmentWorkloadChart.displayName = "DepartmentWorkloadChart";
