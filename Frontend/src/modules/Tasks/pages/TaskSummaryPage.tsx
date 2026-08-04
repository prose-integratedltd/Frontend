import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  CalendarDays,
  ListChecks,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { API } from "@/api";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  TaskSummaryResponse,
  TaskSummaryDayItem,
  TaskSummaryMonthItem,
} from "../types";

async function fetchTaskSummary() {
  const { data } = await API.get<TaskSummaryResponse>("/tasks/summary/");
  return data;
}

const summaryCards = (data?: TaskSummaryResponse) => [
  {
    label: "Total Tasks",
    value: data?.total_tasks ?? 0,
    icon: ListChecks,
    detail: "Total tasks in the system",
  },
  {
    label: "Completed Tasks",
    value: data?.completed_tasks ?? 0,
    icon: TrendingUp,
    detail: "Tasks completed successfully",
  },
  {
    label: "Overdue Tasks",
    value: data?.overdue_tasks ?? 0,
    icon: CalendarDays,
    detail: "Tasks past their planned start date",
  },
  {
    label: "Avg Completion Rate",
    value: `${data?.avg_completion_rate.toFixed(1) ?? 0}%`,
    icon: BarChart3,
    detail: "Average completion rate by assignee",
  },
];

const areaColors = {
  tasks: "hsl(var(--chart-1))",
};

export default function TaskSummaryPage() {
  const [params] = useState<Record<string, unknown>>({});

  const { data, refetch, isFetching } = useQuery({
    queryKey: ["task-summary", params],
    queryFn: fetchTaskSummary,
    placeholderData: keepPreviousData,
  });

  const completionTable = useMemo(
    () => data?.completion_by_user ?? [],
    [data],
  );

  const busiestDays = useMemo<TaskSummaryDayItem[]>(
    () => data?.busiest_days ?? [],
    [data],
  );

  const busiestMonths = useMemo<TaskSummaryMonthItem[]>(
    () => data?.busiest_months ?? [],
    [data],
  );

  const formatLongDay = (isoDate: string) =>
    new Date(isoDate).toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const formatLongMonth = (yearMonth: string) => {
    const date = new Date(`${yearMonth}-01`);
    return date.toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Task Summary
          </h1>
          <p className="text-sm text-muted-foreground">
            KPI dashboard for tasks, completion performance, and activity trends.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="h-9 gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards(data).map((card) => (
          <Card key={card.label}>
            <CardHeader className="flex items-center justify-between gap-4 pb-4">
              <div>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.label}
                </CardTitle>
                <p className="mt-2 text-3xl font-semibold text-foreground">
                  {card.value}
                </p>
              </div>
              <div className="rounded-xl bg-muted p-3 text-muted-foreground">
                <card.icon className="h-6 w-6" />
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {card.detail}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Completion Rate by Staff</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="min-w-full divide-y divide-border text-left text-sm">
                <thead className="bg-muted text-xs uppercase tracking-[0.12em] text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Staff</th>
                    <th className="px-4 py-3 text-right">Tasks</th>
                    <th className="px-4 py-3 text-right">Completed</th>
                    <th className="px-4 py-3 text-right">Completion %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-background">
                  {completionTable.map((item) => (
                    <tr key={item.username}>
                      <td className="px-4 py-3">{item.username}</td>
                      <td className="px-4 py-3 text-right">{item.total}</td>
                      <td className="px-4 py-3 text-right">{item.completed}</td>
                      <td className="px-4 py-3 text-right">
                        <Badge variant="secondary">
                          {item.completion_rate.toFixed(1)}%
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Task Assigner</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data?.top_assigned_by ? (
                <div>
                  <p className="text-lg font-semibold text-foreground">
                    {data.top_assigned_by.username}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Assigned {data.top_assigned_by.count} tasks
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No task assignment data available.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Days With Most Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {busiestDays.length ? (
                busiestDays.map((day) => (
                  <div key={day.date} className="flex items-center justify-between gap-2">
                    <span>{formatLongDay(day.date)}</span>
                    <Badge>{day.count}</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No activity data available.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Months With Most Assigned Tasks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {busiestMonths.length ? (
                busiestMonths.map((month) => (
                  <div key={month.month} className="flex items-center justify-between gap-2">
                    <span>{formatLongMonth(month.month)}</span>
                    <Badge>{month.count}</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No monthly assignment data available.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task Activity Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ChartContainer
              className="h-full"
              config={{ tasks: { label: "Tasks Created", color: "hsl(var(--chart-1))" } }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={busiestDays.map((item) => ({
                    name: item.date,
                    value: item.count,
                  }))}
                  margin={{ top: 16, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={areaColors.tasks}
                    fill={areaColors.tasks}
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
