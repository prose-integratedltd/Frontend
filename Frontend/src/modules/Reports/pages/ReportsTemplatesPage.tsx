import { useMemo } from "react";
import { ArrowLeft, FileText, Plus, RefreshCw, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { reportsApi } from "../api";
import type { ReportTemplate } from "../types";

export default function ReportsTemplatesPage() {
  const navigate = useNavigate();
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useQuery<ReportTemplate[]>({
    queryKey: ["report-templates"],
    queryFn: async () => {
      const result = await reportsApi.listTemplates({ page_size: 200 });
      return Array.isArray(result) ? result : result.results;
    },
  });

  const templates = useMemo(() => data ?? [], [data]);

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to reports dashboard"
            onClick={() => navigate("/reports/dashboard")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Report templates
            </h1>
            <p className="text-sm text-muted-foreground">
              Reuse saved filters to generate reports quickly.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Permission permission={PERMISSIONS.REPORTS_CREATE}>
            <Button onClick={() => navigate("/reports/builder")}>
              <Plus className="mr-2 h-4 w-4" />
              Create template
            </Button>
          </Permission>
        </div>
      </div>

      {isError ? (
        <Card>
          <CardContent className="space-y-3 py-10 text-center">
            <p role="alert" className="text-sm text-destructive">
              Could not load report templates.
            </p>
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Loading templates…
          </CardContent>
        </Card>
      ) : templates.length === 0 ? (
        <Card>
          <CardContent className="space-y-4 py-12 text-center">
            <p className="text-sm text-muted-foreground">
              No report templates yet. Configure filters in the report builder and save them for reuse.
            </p>
            <Permission permission={PERMISSIONS.REPORTS_CREATE}>
              <Button onClick={() => navigate("/reports/builder")}>
                Open report builder
              </Button>
            </Permission>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {templates.map((template) => (
            <Card key={template.id} className="overflow-hidden">
              <CardHeader className="border-b bg-muted/40">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <Badge variant="secondary" className="mt-2">
                      {template.report_type.replaceAll("_", " ")}
                    </Badge>
                  </div>
                  <div className="rounded-lg bg-background p-2">
                    {template.is_public ? (
                      <ShieldCheck className="h-4 w-4 text-green-600" />
                    ) : (
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <p className="min-h-10 text-sm text-muted-foreground">
                  {template.description || "No description provided."}
                </p>
                {Object.keys(template.default_parameters).length > 0 && (
                  <div className="rounded-lg border bg-muted/20 p-3">
                    <p className="mb-2 text-xs font-medium uppercase text-muted-foreground">
                      Saved filters
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(template.default_parameters).map(([key, value]) => (
                        <span
                          key={key}
                          className="rounded-full bg-background px-2 py-1 text-xs text-muted-foreground"
                        >
                          {key.replaceAll("_", " ")}: {String(value || "—")}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between border-t pt-3">
                  <span className="text-xs text-muted-foreground">
                    {template.is_public ? "Public template" : "Private template"}
                  </span>
                  <Permission permission={PERMISSIONS.REPORTS_CREATE}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate(`/reports/builder?template=${template.id}`)
                      }
                    >
                      Use template
                    </Button>
                  </Permission>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
