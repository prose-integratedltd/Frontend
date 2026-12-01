import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock3,
  FileText,
  RefreshCw,
  XCircle,
  Download,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { reportsApi } from "../api";
import type { ReportSummaryResponse } from "../types";

export default function ReportsSummaryPage() {
  const navigate = useNavigate();
  const { data, isLoading, refetch, isFetching, isError } = useQuery<ReportSummaryResponse>({
    queryKey: ["reports-summary"],
    queryFn: reportsApi.summary,
    staleTime: 30_000,
  });

  const summaryCards = useMemo(
    () => [
      {
        label: "Total reports",
        value: data?.total_reports ?? 0,
        icon: FileText,
        detail: "All generated reports",
      },
      {
        label: "Completed",
        value: data?.completed_reports ?? 0,
        icon: CheckCircle2,
        detail: "Successfully completed reports",
      },
      {
        label: "Processing",
        value: data?.processing_reports ?? 0,
        icon: Clock3,
        detail: "Reports being generated",
      },
      {
        label: "Failed",
        value: data?.failed_reports ?? 0,
        icon: XCircle,
        detail: "Reports requiring attention",
      },
    ],
    [data],
  );

  const statusChart = useMemo(
    () =>
      (data?.status_breakdown ?? []).map((item) => ({
        name: item.status,
        count: item.count,
      })),
    [data],
  );

  const typeChart = useMemo(
    () =>
      (data?.report_type_breakdown ?? []).map((item) => ({
        name: item.report_type,
        count: item.count,
      })),
    [data],
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Reports Summary</h1>
          <p className="text-sm text-muted-foreground">
            Operational overview of generated, scheduled, and recent reports.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching} className="h-9 gap-2">
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <Card key={card.label}>
            <CardHeader className="flex items-center justify-between gap-4 pb-4">
              <div>
                <CardTitle className="text-sm font-medium text-muted-foreground">{card.label}</CardTitle>
                <p className="mt-2 text-3xl font-semibold text-foreground">
                  {isLoading ? "—" : card.value.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-muted p-3 text-muted-foreground">
                <card.icon className="h-6 w-6" />
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{card.detail}</CardContent>
          </Card>
        ))}
      </div>

      {isError && (
        <Card>
          <CardContent className="flex items-center justify-between gap-4 py-4">
            <p role="alert" className="text-sm text-destructive">
              Could not load the report summary.
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Status breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="py-24 text-center text-sm text-muted-foreground">
                Loading status breakdown…
              </p>
            ) : statusChart.length === 0 ? (
              <p className="py-24 text-center text-sm text-muted-foreground">
                No report statuses to show yet.
              </p>
            ) : <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChart} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Report type mix</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="py-24 text-center text-sm text-muted-foreground">
                Loading report types…
              </p>
            ) : typeChart.length === 0 ? (
              <p className="py-24 text-center text-sm text-muted-foreground">
                No report types to show yet.
              </p>
            ) : <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeChart} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#14b8a6" />
                </BarChart>
              </ResponsiveContainer>
            </div>}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent reports</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading recent reports…</p>
          ) : !data ? (
            <p className="text-sm text-muted-foreground">Recent reports are unavailable.</p>
          ) : data?.recent_reports.length ? (
            <div className="space-y-3">
              {data.recent_reports.map((report) => (
                <div key={report.id} className="flex flex-col gap-2 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <button
                      type="button"
                      className="text-left font-medium text-foreground hover:text-primary"
                      onClick={() => navigate(`/reports/${report.id}`)}
                    >
                      {report.title}
                    </button>
                    <p className="text-sm text-muted-foreground">
                      {report.report_type.replaceAll("_", " ")} • {report.format.toUpperCase()} • {report.record_count.toLocaleString()} rows
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={report.status === "completed" ? "default" : report.status === "failed" ? "destructive" : "secondary"}>
                      {report.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {report.generated_at ? new Date(report.generated_at).toLocaleString() : "—"}
                    </span>
                    {report.status === "completed" && (
                      <Button asChild size="sm" variant="outline">
                        <a href={reportsApi.downloadUrl(report.id)}>
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No report activity yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
