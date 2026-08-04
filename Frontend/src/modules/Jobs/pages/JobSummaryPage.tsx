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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { API } from "@/api";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  JobSummaryParams,
  JobSummaryResponse,
  JobType,
  JobStatus,
} from "../types/job.types";

const statusOptions: Array<{ value: JobStatus | ""; label: string }> = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In progress" },
  { value: "on_hold", label: "On hold" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const jobTypeOptions: Array<{ value: JobType | ""; label: string }> = [
  { value: "", label: "All job types" },
  { value: "sea", label: "Sea" },
  { value: "air", label: "Air" },
  { value: "transport", label: "Transport" },
  { value: "packing", label: "Packing" },
  { value: "car_hire", label: "Car hire" },
  { value: "letter_delivery", label: "Letters" },
  { value: "others", label: "Others" },
];

const sortOptions = [
  { value: "-updated_at", label: "Latest updated" },
  { value: "-created_at", label: "Newest" },
  { value: "created_at", label: "Oldest" },
  { value: "completed_at", label: "Completed date" },
];

async function fetchJobSummary(params: JobSummaryParams) {
  const { data } = await API.get<JobSummaryResponse>("/jobs/summary/", {
    params,
  });
  return data;
}

export function JobSummaryPage() {
  const [params, setParams] = useState<JobSummaryParams>({});

  const { data, refetch, isFetching } = useQuery<JobSummaryResponse, Error>({
    queryKey: ["job-summary", params],
    queryFn: () => fetchJobSummary(params),

    placeholderData: keepPreviousData,
  });

  const summaryCards = useMemo(
    () => [
      {
        label: "Total jobs",
        value: data?.total_jobs ?? 0,
        icon: ListChecks,
        detail: "All jobs in the selected range",
      },
      {
        label: "Completed",
        value: data?.completed_jobs ?? 0,
        icon: TrendingUp,
        detail: "Jobs finished successfully",
      },
      {
        label: "In progress",
        value: data?.in_progress_jobs ?? 0,
        icon: BarChart3,
        detail: "Active jobs currently underway",
      },
      {
        label: "Overdue",
        value: data?.overdue_jobs ?? 0,
        icon: CalendarDays,
        detail: "Jobs older than two weeks",
      },
    ],
    [data],
  );

  const statusBreakdown = useMemo(
    () =>
      data?.status_breakdown.map((item) => ({
        ...item,
        ratio:
          data?.total_jobs > 0
            ? Math.round((item.count / data.total_jobs) * 100)
            : 0,
      })) ?? [],
    [data],
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Job Summary
          </h1>
          <p className="text-sm text-muted-foreground">
            High-level performance and operational metrics for the jobs module.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="h-9 gap-1.5"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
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
            <CardTitle>Summary controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Status
                </label>
                <Select
                  value={params.status ?? ""}
                  onValueChange={(value) =>
                    setParams((prev) => ({
                      ...prev,
                      status: value as JobStatus | undefined,
                    }))
                  }
                >
                  <SelectTrigger className="mt-2 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Job type
                </label>
                <Select
                  value={params.job_type ?? ""}
                  onValueChange={(value) =>
                    setParams((prev) => ({
                      ...prev,
                      job_type: value as JobType | undefined,
                    }))
                  }
                >
                  <SelectTrigger className="mt-2 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {jobTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Department
                </label>
                <Input
                  placeholder="Department code"
                  value={params.department ?? ""}
                  onChange={(event) =>
                    setParams((prev) => ({
                      ...prev,
                      department: event.target.value || undefined,
                    }))
                  }
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Sort order
                </label>
                <Select
                  value={params.sort ?? "-updated_at"}
                  onValueChange={(value) =>
                    setParams((prev) => ({
                      ...prev,
                      sort: value,
                    }))
                  }
                >
                  <SelectTrigger className="mt-2 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Search
              </label>
              <Input
                placeholder="Job ID, PO, invoice or description"
                value={params.search ?? ""}
                onChange={(event) =>
                  setParams((prev) => ({
                    ...prev,
                    search: event.target.value || undefined,
                  }))
                }
              />
            </div>

            <Separator />

            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-center justify-between">
                <span>Average completion</span>
                <span>
                  {data?.avg_completion_hours
                    ? `${data.avg_completion_hours}h`
                    : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Total filtered jobs</span>
                <span>{data?.total_jobs ?? 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ChartContainer
                config={{
                  pending: { label: "Pending", color: "#64748b" },
                  in_progress: { label: "In progress", color: "#2563eb" },
                  on_hold: { label: "On hold", color: "#f59e0b" },
                  completed: { label: "Completed", color: "#16a34a" },
                  cancelled: { label: "Cancelled", color: "#dc2626" },
                }}
                className="h-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={statusBreakdown}
                    margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="#2563eb" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Job type trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ChartContainer
                config={{ type: { label: "Job type count", color: "#2563eb" } }}
                className="h-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data?.type_breakdown ?? []}
                    margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#2563eb"
                      fill="#3b82f6"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent jobs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.recent_jobs?.length ? (
              data.recent_jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl border border-border px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-foreground">{job.job_id}</p>
                    <Badge>{job.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {job.job_type.replace("_", " ")}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{job.po_number ?? "No PO"}</span>
                    <span>{job.invoice_id ?? "No invoice"}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No recent jobs found.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
