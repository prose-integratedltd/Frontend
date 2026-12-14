import { useState } from "react";
import { useParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  CalendarCheck2,
  ChartNoAxesCombined,
  CircleAlert,
  ListTodo,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppSelector } from "@/store/hooks";
import { getAccountPerformance } from "@/features/account/api/accountApi";
import { PerformanceMetric } from "@/features/account/components/PerformanceMetric";
import { PerformanceTrendChart } from "@/features/account/components/PerformanceTrendChart";
import { RecentCompletions } from "@/features/account/components/RecentCompletions";
import type { AccountPerformancePeriod } from "@/features/account/types/accountTypes";
import { hrApi } from "@/modules/HR/api";

const periodOptions: { value: AccountPerformancePeriod; label: string }[] = [
  { value: "day", label: "Daily" },
  { value: "month", label: "Monthly" },
  { value: "quarter", label: "Quarterly" },
  { value: "year", label: "Yearly" },
];

export default function Account() {
  const [period, setPeriod] = useState<AccountPerformancePeriod>("month");
  const { staffId } = useParams<{ staffId: string }>();
  const isStaffRoute = staffId !== undefined;
  const parsedStaffId = staffId && /^\d+$/.test(staffId) ? Number(staffId) : undefined;
  const targetUserId = parsedStaffId;
  const user = useAppSelector((state) => state.auth.user);
  const staffQuery = useQuery({
    queryKey: ["staff-performance-profile", targetUserId],
    queryFn: () => hrApi.staff(targetUserId!),
    enabled: isStaffRoute && Boolean(targetUserId),
  });
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ["account-performance", period, targetUserId],
    queryFn: () => getAccountPerformance(period, targetUserId),
    placeholderData: keepPreviousData,
    enabled: !isStaffRoute || staffQuery.isSuccess,
  });

  const fullName = targetUserId
    ? staffQuery.data?.full_name
    : [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const metric = data?.metrics;
  const changeDirection =
    (metric?.completed_change ?? 0) > 0
      ? "up"
      : (metric?.completed_change ?? 0) < 0
        ? "down"
        : "flat";

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-5 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">
            {targetUserId ? "Staff performance" : "My Performance"}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-foreground sm:text-3xl">
            {targetUserId ? `${fullName ?? "Staff member"}'s performance` : "My Performance"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {(targetUserId ? staffQuery.data?.department : user?.department) ?? "Personal activity"} | {data?.period_label ?? "Task completion and workload"}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Select value={period} onValueChange={(value) => setPeriod(value as AccountPerformancePeriod)}>
            <SelectTrigger className="w-36" aria-label="Performance period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {periodOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Refresh performance data"
            title="Refresh performance data"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={isFetching ? "size-4 animate-spin" : "size-4"} />
          </Button>
        </div>
      </header>

      {((isStaffRoute && (!targetUserId || staffQuery.isError)) || isError) ? (
        <section className="flex flex-col items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-5 py-12 text-center">
          <AlertCircle className="size-7 text-destructive" aria-hidden="true" />
          <div>
            <h2 className="font-medium text-foreground">Performance data is unavailable</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The account performance service could not be reached.
            </p>
          </div>
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        </section>
      ) : (
        <>
          {isLoading || !data ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {periodOptions.map((option) => (
                <div key={option.value} className="h-32 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : (
            <>
              <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Performance metrics">
                <PerformanceMetric
                  label="Tasks completed"
                  value={metric!.completed.toLocaleString()}
                  detail={`${metric!.completed_change > 0 ? "+" : ""}${metric!.completed_change_percent}% vs ${data.comparison_label}`}
                  icon={CalendarCheck2}
                  tone="green"
                  trend={changeDirection}
                />
                <PerformanceMetric
                  label="Tasks assigned"
                  value={metric!.assigned.toLocaleString()}
                  detail={`${data.period_label} assignments`}
                  icon={ListTodo}
                  tone="blue"
                />
                <PerformanceMetric
                  label="Completion rate"
                  value={`${metric!.completion_rate.toFixed(1)}%`}
                  detail={`${metric!.assigned_completed} of ${metric!.assigned} assigned tasks completed`}
                  icon={ChartNoAxesCombined}
                  tone="orange"
                />
                <PerformanceMetric
                  label="Overdue and open"
                  value={metric!.overdue.toLocaleString()}
                  detail={`${metric!.open} open from this period`}
                  icon={CircleAlert}
                  tone="red"
                />
              </section>

              <section className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                <div className="flex flex-col gap-1 border-b border-border px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="font-semibold text-foreground">Completion trend</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Tasks completed over time, grouped {period === "day" ? "by day" : period === "month" ? "by month" : period === "quarter" ? "by quarter" : "by year"}.
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">Compared with {data.comparison_label}</p>
                </div>
                <div className="px-3 pb-3 pt-5 sm:px-5">
                  <PerformanceTrendChart data={data.trend} />
                </div>
              </section>

              <section className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
                <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
                  <div>
                    <h2 className="font-semibold text-foreground">Recent completions</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Completed during {data.period_label.toLowerCase()}.</p>
                  </div>
                  {metric!.completed_change !== 0 && (
                    <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                      {metric!.completed_change > 0 ? (
                        <ArrowUpRight className="size-4 text-emerald-700 dark:text-emerald-300" />
                      ) : (
                        <ArrowDownRight className="size-4 text-rose-700 dark:text-rose-300" />
                      )}
                      {Math.abs(metric!.completed_change)} vs previous
                    </span>
                  )}
                </div>
                <RecentCompletions items={data.recent_completions} />
              </section>
            </>
          )}
        </>
      )}
    </main>
  );
}