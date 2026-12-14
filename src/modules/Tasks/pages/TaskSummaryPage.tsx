import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  CalendarDays,
  ListChecks,
  RefreshCw,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { API } from "@/api";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import type {
  TaskSummaryResponse,
  TaskSummaryDayItem,
  TaskSummaryMonthItem,
} from "../types";

async function fetchTaskSummary(timeRange: string) {
  const { data } = await API.get<TaskSummaryResponse>("/tasks/summary/", {
    params: { time_range: timeRange },
  });
  return data;
}

const formatLongDay = (isoDate: string) => {
  if (!isoDate) return "-";
  return new Date(isoDate).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

const formatLongMonth = (yearMonth: string) => {
  if (!yearMonth) return "-";
  const [year, month] = yearMonth.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
};

export default function TaskSummaryPage() {
  const [timeRange, setTimeRange] = useState<string>("30d");

  const { data, refetch, isFetching, isLoading } = useQuery({
    queryKey: ["task-summary", timeRange],
    queryFn: () => fetchTaskSummary(timeRange),
    placeholderData: keepPreviousData,
  });

  const summaryCards = useMemo(
    () => [
      {
        label: "Total Tasks",
        value: data?.total_tasks?.toLocaleString() ?? "0",
        icon: ListChecks,
        detail: "Total tasks in system",
      },
      {
        label: "Completed Tasks",
        value: data?.completed_tasks?.toLocaleString() ?? "0",
        icon: TrendingUp,
        detail: "Successfully resolved tasks",
      },
      {
        label: "Overdue Tasks",
        value: data?.overdue_tasks?.toLocaleString() ?? "0",
        icon: CalendarDays,
        detail: "Pending past planned schedule",
      },
      {
        label: "Avg Completion Rate",
        value: `${(data?.avg_completion_rate ?? 0).toFixed(1)}%`,
        icon: BarChart3,
        detail: "Performance average across staff",
      },
    ],
    [data],
  );

  const completionTable = useMemo(() => data?.completion_by_user ?? [], [data]);
  const busiestDays = useMemo<TaskSummaryDayItem[]>(
    () => data?.busiest_days ?? [],
    [data],
  );
  const busiestMonths = useMemo<TaskSummaryMonthItem[]>(
    () => data?.busiest_months ?? [],
    [data],
  );

  return (
    <div className="container mx-auto space-y-6 py-6">
      {/* Header Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Task Summary
          </h1>
          <p className="text-sm text-muted-foreground">
            Operational KPIs, performance leaderboard, and activity metrics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px] h-9 text-xs">
              <SelectValue placeholder="Select Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-9 gap-2"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.label}
              </CardTitle>
              <div className="rounded-md bg-muted p-2 text-muted-foreground">
                <card.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20 mb-1" />
              ) : (
                <div className="text-2xl font-bold tracking-tight text-foreground">
                  {card.value}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {card.detail}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Sections */}
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {/* Left Column: Staff Leaderboard */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Completion Rate by Staff</CardTitle>
            <CardDescription>
              Individual breakdown of assigned tasks and outcomes.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="min-w-full divide-y divide-border text-left text-sm">
                <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">Staff Member</th>
                    <th className="px-4 py-3 text-right font-medium">Total</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Completed
                    </th>
                    <th className="px-4 py-3 text-right font-medium">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-background">
                  {isLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3">
                          <Skeleton className="h-4 w-24" />
                        </td>
                        <td className="px-4 py-3">
                          <Skeleton className="h-4 w-8 ml-auto" />
                        </td>
                        <td className="px-4 py-3">
                          <Skeleton className="h-4 w-8 ml-auto" />
                        </td>
                        <td className="px-4 py-3">
                          <Skeleton className="h-4 w-12 ml-auto" />
                        </td>
                      </tr>
                    ))
                  ) : completionTable.length > 0 ? (
                    completionTable.map((item) => (
                      <tr
                        key={item.username}
                        className="hover:bg-muted/50 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-foreground">
                          {item.username}
                        </td>
                        <td className="px-4 py-3 text-right">{item.total}</td>
                        <td className="px-4 py-3 text-right">
                          {item.completed}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Badge
                            variant={
                              item.completion_rate >= 80
                                ? "default"
                                : "secondary"
                            }
                            className="font-mono text-xs"
                          >
                            {(item.completion_rate ?? 0).toFixed(1)}%
                          </Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-sm text-muted-foreground"
                      >
                        No team performance records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Key Activity Highlights */}
        <div className="grid gap-6">
          {/* Top Assigner */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Top Task Assigner
              </CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : data?.top_assigned_by ? (
                <div>
                  <p className="text-xl font-bold text-foreground">
                    {data.top_assigned_by.username}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Assigned{" "}
                    <span className="font-semibold text-foreground">
                      {data.top_assigned_by.count}
                    </span>{" "}
                    total tasks
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No task assignment data recorded.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Busiest Days */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">
                Busiest Activity Days
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading ? (
                <Skeleton className="h-16 w-full" />
              ) : busiestDays.length > 0 ? (
                busiestDays.slice(0, 4).map((day) => (
                  <div
                    key={day.date}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-muted-foreground">
                      {formatLongDay(day.date)}
                    </span>
                    <Badge variant="outline">{day.count} tasks</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No recent daily peaks recorded.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Busiest Months */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">
                Peak Monthly Volumes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading ? (
                <Skeleton className="h-16 w-full" />
              ) : busiestMonths.length > 0 ? (
                busiestMonths.slice(0, 4).map((month) => (
                  <div
                    key={month.month}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-muted-foreground">
                      {formatLongMonth(month.month)}
                    </span>
                    <Badge variant="outline">{month.count} tasks</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No monthly trends available.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Activity Trend Area Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Task Activity Trend</CardTitle>
          <CardDescription>
            Daily task generation over the selected time window.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-72 w-full">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : busiestDays.length > 0 ? (
              <ChartContainer
                className="h-full w-full"
                config={{
                  tasks: {
                    label: "Tasks Created",
                    color: "hsl(var(--primary))",
                  },
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={busiestDays.map((item) => ({
                      name: formatLongDay(item.date),
                      value: item.count,
                    }))}
                    margin={{ top: 12, right: 12, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="tasksGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="hsl(var(--primary))"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="hsl(var(--primary))"
                          stopOpacity={0.0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      className="stroke-border/60"
                    />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      className="text-xs text-muted-foreground"
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      className="text-xs text-muted-foreground"
                      allowDecimals={false}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fill="url(#tasksGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No trend data available for this range.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
