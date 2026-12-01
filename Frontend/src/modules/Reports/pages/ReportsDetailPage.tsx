import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Download, FileText, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { reportsApi } from "../api";
import type { ReportStatus } from "../types";

const statusVariant: Record<
  ReportStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "outline",
  processing: "secondary",
  completed: "default",
  failed: "destructive",
};

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleString() : "—";

const formatFileSize = (size: number) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export default function ReportsDetailPage() {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const id = Number(reportId);
  const reportQuery = useQuery({
    queryKey: ["report-detail", id],
    queryFn: () => reportsApi.get(id),
    enabled: Number.isInteger(id) && id > 0,
    refetchInterval: (query) =>
      query.state.data?.status === "pending" ||
      query.state.data?.status === "processing"
        ? 2500
        : false,
  });

  useEffect(() => {
    if (
      reportQuery.data?.status === "completed" ||
      reportQuery.data?.status === "failed"
    ) {
      queryClient.invalidateQueries({ queryKey: ["reports-list"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary"] });
    }
  }, [queryClient, reportQuery.data?.status]);

  const deleteMutation = useMutation({
    mutationFn: () => reportsApi.delete(id),
    onSuccess: () => {
      toast.success("Report deleted.");
      queryClient.invalidateQueries({ queryKey: ["reports-list"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary-dashboard"] });
      navigate("/reports");
    },
    onError: () => toast.error("Could not delete report. Please try again."),
  });

  if (!Number.isInteger(id) || id < 1) {
    return (
      <div className="container mx-auto py-6">
        <p role="alert" className="text-sm text-destructive">
          The report ID is invalid.
        </p>
        <Button className="mt-4" variant="outline" onClick={() => navigate("/reports")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to reports
        </Button>
      </div>
    );
  }

  if (reportQuery.isLoading) {
    return (
      <div className="container mx-auto flex items-center gap-2 py-10 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading report…
      </div>
    );
  }

  if (reportQuery.isError || !reportQuery.data) {
    return (
      <div className="container mx-auto space-y-4 py-6">
        <p role="alert" className="text-sm text-destructive">
          Could not load this report.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => reportQuery.refetch()}>
            Try again
          </Button>
          <Button variant="ghost" onClick={() => navigate("/reports")}>
            Back to reports
          </Button>
        </div>
      </div>
    );
  }

  const report = reportQuery.data;
  const isPending = report.status === "pending" || report.status === "processing";

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to reports"
            onClick={() => navigate("/reports")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                {report.title}
              </h1>
              <Badge variant={statusVariant[report.status]}>{report.status}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {report.report_type.replaceAll("_", " ")} · {report.format.toUpperCase()}
            </p>
          </div>
        </div>
        <div className="flex gap-2 pl-11 sm:pl-0">
          {report.status === "completed" && (
            <Button asChild>
              <a href={reportsApi.downloadUrl(report.id)}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </a>
            </Button>
          )}
          <Permission permission={PERMISSIONS.REPORTS_DELETE}>
            <Button
              variant="outline"
              onClick={() => {
                if (window.confirm(`Delete "${report.title}"?`)) {
                  deleteMutation.mutate();
                }
              }}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </Permission>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Generated", formatDate(report.generated_at)],
          ["Records", report.record_count.toLocaleString()],
          ["File size", formatFileSize(report.file_size)],
          ["Generation time", `${report.generation_time.toFixed(2)}s`],
        ].map(([label, value]) => (
          <Card key={label}>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-2 font-semibold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Report details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isPending && (
            <div className="flex items-center gap-2 rounded-lg border p-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              This report is being generated. Status refreshes automatically.
            </div>
          )}
          {report.status === "failed" && (
            <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
              {report.error_message || "Report generation failed."}
            </p>
          )}
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Created by</dt>
              <dd className="mt-1 text-sm">
                {typeof report.generated_by === "number"
                  ? `User #${report.generated_by}`
                  : report.generated_by?.username ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Report ID</dt>
              <dd className="mt-1 text-sm">{report.id}</dd>
            </div>
          </dl>
          {Object.keys(report.parameters).length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-medium">Applied filters</h3>
              <dl className="grid gap-2 sm:grid-cols-2">
                {Object.entries(report.parameters).map(([key, value]) => (
                  <div key={key} className="flex justify-between gap-4 rounded-md bg-muted/40 px-3 py-2 text-sm">
                    <dt className="capitalize text-muted-foreground">{key.replaceAll("_", " ")}</dt>
                    <dd className="break-all text-right">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
