import { memo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import type { DashboardResponse } from "../../types/dashboardContract";

const chartConfig = {
  active_jobs: {
    label: "Active Jobs",
    color: "hsl(var(--chart-1))",
  },
  capacity: {
    label: "Max Capacity",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;

export const DepartmentWorkloadChart = memo(
  ({ data }: { data: DashboardResponse }) => {
    return (
      <Card className="rounded-lg">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm font-medium">
            Department Workload
          </CardTitle>
          <CardDescription className="text-xs">
            Active jobs vs. maximum capacity per department
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-0">
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <BarChart
              accessibilityLayer
              data={data.charts.department_workload}
              margin={{
                left: 0,
                right: 12,
                top: 8,
                bottom: 0,
              }}
              barGap={4}
            >
              <CartesianGrid vertical={false} />

              <XAxis
                dataKey="department"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval={0}
                angle={-35}
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />

              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dashed" />}
              />

              <ChartLegend content={<ChartLegendContent />} />

              <Bar
                dataKey="active_jobs"
                fill="var(--color-active_jobs)"
                radius={4}
                maxBarSize={32}
              />

              <Bar
                dataKey="capacity"
                fill="var(--color-capacity)"
                radius={4}
                maxBarSize={32}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    );
  }
);

DepartmentWorkloadChart.displayName = "DepartmentWorkloadChart";