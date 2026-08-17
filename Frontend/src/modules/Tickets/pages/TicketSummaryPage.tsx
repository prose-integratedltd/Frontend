import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Clock3,
  ListChecks,
  Medal,
  RefreshCw,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TicketStatisticsResponse, TimeRangeOption } from "../types";
import { ticketApi } from "../api/tickets.api";
import {
  SelectTrigger,
  Select,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ChartBarShape from "@/components/ChartBarShape";

const summaryCards = (data?: TicketStatisticsResponse) => [
  {
    label: "Total Tickets",
    value: data?.total ?? 0,
    icon: ListChecks,
    detail: "Total tickets in system",
  },
  {
    label: "Open & In Progress",
    value: (data?.open ?? 0) + (data?.in_progress ?? 0),
    icon: Clock3,
    detail: `${data?.open ?? 0} open, ${data?.in_progress ?? 0} in progress`,
  },
  {
    label: "Critical & High Priority",
    value: (data?.critical ?? 0) + (data?.high ?? 0),
    icon: AlertCircle,
    detail: `${data?.critical ?? 0} critical, ${data?.high ?? 0} high`,
  },
  {
    label: "Avg Resolution Time",
    value:
      data?.avg_resolution_time != null
        ? `${data.avg_resolution_time} hrs`
        : "N/A",
    icon: Clock,
    detail: "Average duration to resolve tickets",
  },
];
const STATUS_COLORS = {
  open: "var(--status-open)",
  in_progress: "var(--status-in-progress)",
  resolved: "var(--status-resolved)",
  closed: "var(--status-closed)",
};
const PRIORITY_COLORS = {
  Critical: "var(--priority-critical)",
  High: "var(--priority-high)",
  Medium: "var(--priority-medium)",
  Low: "var(--priority-low)",
} as const;

export type Status = "open" | "in_progress" | "resolved" | "closed";

export type StatusItem = {
  status: Status;
  count: number;
};
export default function TicketSummaryPage() {
  const [params] = useState<Record<string, unknown>>({});
  const [timeRange, setTimeRange] = useState<TimeRangeOption>("all");

  const { data, refetch, isFetching } = useQuery({
    queryKey: ["ticket-summary", params, timeRange],
    queryFn: () => ticketApi.getTicketSummary(timeRange),
    placeholderData: keepPreviousData,
  });

  const statusDistribution = useMemo(
    () => [
      { name: "Open", value: data?.open ?? 0, color: STATUS_COLORS.open },
      {
        name: "In Progress",
        value: data?.in_progress ?? 0,
        color: STATUS_COLORS.in_progress,
      },
      {
        name: "Resolved",
        value: data?.resolved ?? 0,
        color: STATUS_COLORS.resolved,
      },
      { name: "Closed", value: data?.closed ?? 0, color: STATUS_COLORS.closed },
    ],
    [data],
  );

  const priorityDistribution = useMemo(
    () => [
      { priority: "Critical", count: data?.critical ?? 0 },
      { priority: "High", count: data?.high ?? 0 },
      { priority: "Medium", count: data?.medium ?? 0 },
      { priority: "Low", count: data?.low ?? 0 },
    ],
    [data],
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Ticket Summary
          </h1>
          <p className="text-sm text-muted-foreground">
            KPI dashboard for support operations, status breakdown, and response
            metrics.
          </p>
        </div>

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

      {/* Top Metric Cards */}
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

      {/* Main Breakdown Section */}
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        {/* Priority Breakdown Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Tickets by Priority</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-72">
              <ChartContainer
                className="h-full"
                config={{
                  count: {
                    label: "Tickets",
                    color: "var(--chart-1)",
                  },
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={priorityDistribution}
                    margin={{ top: 16, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />

                    <XAxis
                      dataKey="priority"
                      tickLine={false}
                      axisLine={false}
                    />

                    <YAxis tickLine={false} axisLine={false} />

                    <Tooltip content={<ChartTooltipContent />} />

                    <Bar
                      dataKey="count"
                      radius={[4, 4, 0, 0]}
                      shape={
                        <ChartBarShape
                          getColor={(item) => PRIORITY_COLORS[item.priority]}
                        />
                      }
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        {/* Side Panel Stats */}
        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Ticket Volume</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-sm font-medium">Last 7 Days</span>
                <Badge variant="secondary" className="text-sm">
                  {data?.last_7_days ?? 0} tickets
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Last 30 Days</span>
                <Badge variant="secondary" className="text-sm">
                  {data?.last_30_days ?? 0} tickets
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resolution Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {data?.resolved ?? 0} Tickets Resolved
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {data?.closed ?? 0} closed permanently
                  </p>
                </div>
              </div>
              <div className="rounded-md bg-muted p-3">
                <p className="text-xs font-medium text-muted-foreground">
                  Avg Time to Resolution
                </p>
                <p className="text-lg font-bold text-foreground">
                  {data?.avg_resolution_time != null
                    ? `${data.avg_resolution_time} Hours`
                    : "No resolution data yet"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Status Distribution Pie Chart */}

      <div className="grid gap-4 sm:grid-cols-1 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-[1fr_250px] items-center">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {statusDistribution.map((status) => (
                  <div
                    key={status.name}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: status.color }}
                      />
                      <span className="text-muted-foreground">
                        {status.name}
                      </span>
                    </div>
                    <span className="font-semibold">{status.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                IT Leaderboard
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Top IT members by resolved tickets
              </p>
            </div>

            {/* Time Range Filter Controls */}
            <Select
              value={timeRange}
              onValueChange={(val) => setTimeRange(val as TimeRangeOption)}
            >
              <SelectTrigger className="w-[140px] h-8 text-xs">
                <SelectValue placeholder="Select Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {data?.it_leaderboard && data.it_leaderboard.length > 0 ? (
                data.it_leaderboard.map((agent, index) => (
                  <div
                    key={agent.id}
                    className="flex items-center justify-between gap-4 border-b pb-3 last:border-none last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 text-center font-bold text-sm text-muted-foreground">
                        {index === 0 ? (
                          <Medal className="h-5 w-5 text-amber-500 inline" />
                        ) : index === 1 ? (
                          <Medal className="h-5 w-5 text-slate-400 inline" />
                        ) : index === 2 ? (
                          <Medal className="h-5 w-5 text-amber-700 inline" />
                        ) : (
                          `#${index + 1}`
                        )}
                      </span>
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {agent.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium text-foreground">
                        {agent.name}
                      </span>
                    </div>
                    <Badge variant="secondary" className="font-semibold">
                      {agent.resolved_count} resolved
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground py-6 text-center">
                  No tickets resolved in this time frame.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
