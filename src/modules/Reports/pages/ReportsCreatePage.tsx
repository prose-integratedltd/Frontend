import { useState, type FormEvent } from "react";
import { ArrowLeft, Loader2, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { reportsApi } from "../api";
import {
  REPORT_FORMATS,
  REPORT_TYPES,
  type ReportGenerationPayload,
  type ReportOutputFormat,
  type ReportType,
} from "../types";

export default function ReportsCreatePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<ReportGenerationPayload>({
    report_type: "invoice",
    format: "pdf",
  });
  const createMutation = useMutation({
    mutationFn: reportsApi.generate,
    onSuccess: ({ report_id }) => {
      toast.success("Report generation started.");
      navigate(`/reports/${report_id}`);
    },
    onError: (error) => {
      toast.error("Could not start report generation", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createMutation.mutate(form);
  };

  const updateForm = <K extends keyof ReportGenerationPayload>(
    key: K,
    value: ReportGenerationPayload[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  const isClientReport = form.report_type.startsWith("client");

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="space-y-2">
        <Button
          variant="ghost"
          className="w-fit px-0"
          onClick={() => navigate("/reports")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to reports
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Generate report
        </h1>
        <p className="text-sm text-muted-foreground">
          Choose a report type and output format. For advanced filters, open the report builder.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report details</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:max-w-2xl md:grid-cols-2" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="create-report-type">Report type</Label>
              <select
                id="create-report-type"
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                value={form.report_type}
                onChange={(event) =>
                  updateForm("report_type", event.target.value as ReportType)
                }
              >
                {REPORT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-report-format">Format</Label>
              <select
                id="create-report-format"
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                value={form.format}
                onChange={(event) =>
                  updateForm("format", event.target.value as ReportOutputFormat)
                }
              >
                {REPORT_FORMATS.map((format) => (
                  <option key={format.value} value={format.value}>
                    {format.label}
                  </option>
                ))}
              </select>
            </div>

            {isClientReport && (
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="create-report-client">Client ID</Label>
                <Input
                  id="create-report-client"
                  type="number"
                  min="1"
                  required
                  value={form.client ?? ""}
                  onChange={(event) => updateForm("client", event.target.value)}
                />
              </div>
            )}

            <div className="flex flex-wrap gap-2 md:col-span-2">
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Play className="mr-2 h-4 w-4" />
                )}
                {createMutation.isPending ? "Starting…" : "Generate report"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/reports/builder")}
              >
                Open report builder
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
