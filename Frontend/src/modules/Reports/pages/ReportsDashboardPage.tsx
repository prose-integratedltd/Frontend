import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  CalendarRange,
  CheckCircle2,
  Download,
  FileText,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { reportsApi } from "../api";
import type { ReportSummaryResponse } from "../types";

export default function ReportsDashboardPage() {
  const navigate = useNavigate();

  const { data, isLoading, refetch, isFetching } = useQuery<ReportSummaryResponse>({
    queryKey: ["reports-summary-dashboard"],
    queryFn: reportsApi.summary,
    staleTime: 30_000,
  });

  const metrics = useMemo(
    () => [
      {
        label: "Total Reports",
        value: data?.total_reports ?? 0,
        icon: FileText,
        tint: "green",
      },
      {
        label: "Completed",
        value: data?.completed_reports ?? 0,
        icon: CheckCircle2,
        tint: "blue",
      },
      {
        label: "Processing",
        value: data?.processing_reports ?? 0,
        icon: CalendarRange,
        tint: "amber",
      },
      {
        label: "Failed",
        value: data?.failed_reports ?? 0,
        icon: Sparkles,
        tint: "red",
      },
    ],
    [data],
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Reporting Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Generate, schedule, and manage your reports from one operational dashboard.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Permission permission={PERMISSIONS.REPORTS_CREATE}>
            <Button size="sm" onClick={() => navigate("/reports/builder")}>
              <Plus className="mr-2 h-4 w-4" />
              New report
            </Button>
          </Permission>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader className="flex items-center justify-between gap-4 pb-4">
              <div>
                <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
                <p className="mt-2 text-3xl font-semibold text-foreground">
                  {isLoading ? "—" : metric.value.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-muted p-3 text-muted-foreground">
                <metric.icon className="h-6 w-6" />
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      {!data && !isLoading && (
        <Card>
          <CardContent className="flex items-center justify-between gap-4 py-4">
            <p role="alert" className="text-sm text-destructive">
              Could not load reporting metrics.
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Permission permission={PERMISSIONS.REPORTS_CREATE}>
              <Button variant="secondary" className="h-20 justify-start" onClick={() => navigate("/reports/builder?type=invoice")}>
                <FileText className="mr-3 h-5 w-5" />
                Invoice report
              </Button>
              <Button variant="secondary" className="h-20 justify-start" onClick={() => navigate("/reports/builder?type=job")}>
                <BarChart3 className="mr-3 h-5 w-5" />
                Job report
              </Button>
            </Permission>
            <Permission permission={PERMISSIONS.REPORT_SCHEDULE_VIEW}>
              <Button variant="secondary" className="h-20 justify-start" onClick={() => navigate("/reports/scheduled")}>
                <CalendarRange className="mr-3 h-5 w-5" />
                Scheduled reports
              </Button>
            </Permission>
            <Permission permission={PERMISSIONS.REPORT_TEMPLATE_VIEW}>
              <Button variant="secondary" className="h-20 justify-start" onClick={() => navigate("/reports/templates")}>
                <Sparkles className="mr-3 h-5 w-5" />
                View templates
              </Button>
            </Permission>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent reports</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading recent activity…</p>
            ) : !data ? (
              <p className="text-sm text-muted-foreground">
                Recent reports are unavailable. Use Refresh to try again.
              </p>
            ) : data?.recent_reports.length ? (
              <div className="space-y-3">
                {data.recent_reports.slice(0, 5).map((report) => (
                  <div key={report.id} className="rounded-xl border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        className="truncate text-left font-medium text-foreground hover:text-primary"
                        onClick={() => navigate(`/reports/${report.id}`)}
                      >
                        {report.title}
                      </button>
                      <Badge variant={report.status === "completed" ? "default" : report.status === "failed" ? "destructive" : "secondary"}>
                        {report.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {report.report_type.replaceAll("_", " ")} • {report.format.toUpperCase()} • {report.record_count.toLocaleString()} records
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {report.generated_at ? new Date(report.generated_at).toLocaleString() : "—"}
                    </p>
                    {report.status === "completed" && (
                      <a
                        href={reportsApi.downloadUrl(report.id)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No recent report activity yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
