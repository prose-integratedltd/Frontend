import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  CalendarRange,
  CheckCircle2,
  FileText,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { reportsApi } from "../api";
import type { ReportSummaryResponse } from "../types";

export default function ReportsDashboardPage() {
  const navigate = useNavigate();

  const { data, isLoading, refetch, isFetching } = useQuery<ReportSummaryResponse>({
    queryKey: ["reports-summary-dashboard"],
    queryFn: reportsApi.summary,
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
          <Button size="sm" onClick={() => navigate("/reports/builder")}>
            <Plus className="mr-2 h-4 w-4" />
            New report
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader className="flex items-center justify-between gap-4 pb-4">
              <div>
                <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
                <p className="mt-2 text-3xl font-semibold text-foreground">{metric.value}</p>
              </div>
              <div className="rounded-xl bg-muted p-3 text-muted-foreground">
                <metric.icon className="h-6 w-6" />
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Button variant="secondary" className="h-20 justify-start" onClick={() => navigate("/reports/builder")}>
              <FileText className="mr-3 h-5 w-5" />
              Build custom report
            </Button>
            <Button variant="secondary" className="h-20 justify-start" onClick={() => navigate("/reports/templates")}>
              <Sparkles className="mr-3 h-5 w-5" />
              View templates
            </Button>
            <Button variant="secondary" className="h-20 justify-start" onClick={() => navigate("/reports/scheduled")}>
              <CalendarRange className="mr-3 h-5 w-5" />
              Scheduled reports
            </Button>
            <Button variant="secondary" className="h-20 justify-start" onClick={() => navigate("/reports")}>
              <BarChart3 className="mr-3 h-5 w-5" />
              Report history
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent reports</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading recent activity…</p>
            ) : data?.recent_reports.length ? (
              <div className="space-y-3">
                {data.recent_reports.slice(0, 5).map((report) => (
                  <div key={report.id} className="rounded-xl border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-foreground">{report.title}</p>
                      <Badge variant={report.status === "completed" ? "default" : report.status === "failed" ? "destructive" : "secondary"}>
                        {report.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {report.report_type} • {report.format.toUpperCase()}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {report.generated_at ? new Date(report.generated_at).toLocaleString() : "—"}
                    </p>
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
