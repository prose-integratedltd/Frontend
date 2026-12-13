import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Loader2,
  Save,
  XCircle,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import type { PaginatedResponse } from "@/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { clientApi } from "@/modules/Clients/api";
import { hrApi } from "@/modules/HR/api";
import { reportsApi } from "../api";
import {
  REPORT_FORMATS,
  REPORT_TYPES,
  type ReportGenerationPayload,
  type ReportOutputFormat,
  type ReportPreview,
  type ReportType,
} from "../types";

const fetchAllPages = async <T,>(
  fetchPage: (page: number) => Promise<PaginatedResponse<T>>,
) => {
  const results: T[] = [];
  let page = 1;
  let response: PaginatedResponse<T>;

  do {
    response = await fetchPage(page);
    results.push(...response.results);
    page += 1;
  } while (response.next);

  return results;
};

const initialForm: ReportGenerationPayload = {
  report_type: "invoice",
  format: "pdf",
  date_from: "",
  date_to: "",
  department: "",
  client: "",
  status: "",
  job_type: "",
  created_by: "",
  user_id: "",
};

export default function ReportsBuilderPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const templateId = Number(searchParams.get("template"));
  const [formOverrides, setFormOverrides] =
    useState<Partial<ReportGenerationPayload>>({});
  const [preview, setPreview] = useState<ReportPreview | null>(null);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [templateDescription, setTemplateDescription] = useState("");
  const [templatePublic, setTemplatePublic] = useState(false);
  const [activeReportId, setActiveReportId] = useState<number | null>(null);

  const templateQuery = useQuery({
    queryKey: ["report-template", templateId],
    queryFn: () => reportsApi.getTemplate(templateId),
    enabled: Number.isInteger(templateId) && templateId > 0,
  });

  const templateParameters = templateQuery.data?.default_parameters;
  const templateType = REPORT_TYPES.find(
    (item) => item.value === templateQuery.data?.report_type,
  )?.value;
  const hasUnsupportedTemplateType =
    Boolean(templateQuery.data) &&
    templateType === undefined &&
    formOverrides.report_type === undefined;
  const requestedType = REPORT_TYPES.find(
    (item) => item.value === searchParams.get("type"),
  )?.value;
  const templateValue = (key: string) => {
    const value = templateParameters?.[key];
    return typeof value === "string" || typeof value === "number"
      ? String(value)
      : "";
  };
  const form: ReportGenerationPayload = {
    ...initialForm,
    report_type: templateType ?? requestedType ?? initialForm.report_type,
    format: templateParameters?.format === "excel" ? "excel" : initialForm.format,
    date_from: templateValue("date_from"),
    date_to: templateValue("date_to"),
    department: templateValue("department"),
    client: templateValue("client"),
    status: templateValue("status"),
    job_type: templateValue("job_type"),
    created_by: templateValue("created_by"),
    user_id: templateValue("user_id"),
    ...formOverrides,
  };

  const isStaffReport =
    form.report_type === "staff" || form.report_type === "performance";
  const clientsQuery = useQuery({
    queryKey: ["report-builder-clients"],
    queryFn: () =>
      fetchAllPages((page) => clientApi.list({ page, page_size: 100 })),
  });
  const staffQuery = useQuery({
    queryKey: ["report-builder-staff"],
    queryFn: () =>
      fetchAllPages((page) =>
        hrApi.listStaff({ page: String(page), page_size: "100" }),
      ),
    enabled: isStaffReport,
  });
  const clients = clientsQuery.data?.filter((client) => client.is_active) ?? [];
  const staff = staffQuery.data?.filter((member) => member.is_active) ?? [];

  const statusQuery = useQuery({
    queryKey: ["report-generation-status", activeReportId],
    queryFn: () => reportsApi.status(activeReportId!),
    enabled: activeReportId !== null,
    refetchInterval: (query) =>
      query.state.data?.status === "pending" ||
      query.state.data?.status === "processing"
        ? 2000
        : false,
  });

  const previewMutation = useMutation({
    mutationFn: reportsApi.preview,
    onSuccess: setPreview,
    onError: (error) => {
      setPreview(null);
      toast.error("Could not preview report", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    },
  });

  const generateMutation = useMutation({
    mutationFn: reportsApi.generate,
    onSuccess: ({ report_id }) => {
      setActiveReportId(report_id);
      setPreview(null);
      queryClient.invalidateQueries({ queryKey: ["reports-list"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary"] });
      toast.success("Report generation started.");
    },
    onError: (error) => {
      toast.error("Could not start report generation", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    },
  });

  const templateMutation = useMutation({
    mutationFn: reportsApi.createTemplate,
    onSuccess: () => {
      toast.success("Template saved.");
      setTemplateDialogOpen(false);
      setTemplateName("");
      setTemplateDescription("");
      setTemplatePublic(false);
      queryClient.invalidateQueries({ queryKey: ["report-templates"] });
    },
    onError: (error) => {
      toast.error("Could not save template", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    },
  });

  useEffect(() => {
    if (
      statusQuery.data?.status !== "completed" &&
      statusQuery.data?.status !== "failed"
    ) {
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["reports-list"] });
    queryClient.invalidateQueries({ queryKey: ["reports-summary-dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["reports-summary"] });
  }, [queryClient, statusQuery.data?.status]);

  const updateForm = <K extends keyof ReportGenerationPayload>(
    key: K,
    value: ReportGenerationPayload[K],
  ) => setFormOverrides((current) => ({ ...current, [key]: value }));

  const handlePreview = () => {
    setPreview(null);
    previewMutation.mutate(form);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    generateMutation.mutate(form);
  };

  const handleSaveTemplate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    templateMutation.mutate({
      name: templateName.trim(),
      description: templateDescription.trim(),
      report_type: form.report_type,
      default_parameters: {
        date_from: form.date_from || "",
        date_to: form.date_to || "",
        department: form.department || "",
        client: form.client || "",
        status: form.status || "",
        job_type: form.job_type || "",
        created_by: form.created_by || "",
        user_id: form.user_id || "",
        format: form.format,
      },
      is_public: templatePublic,
    });
  };

  const isClientReport = form.report_type.startsWith("client");
  const canPreview =
    form.report_type === "invoice" || form.report_type === "job";
  const activeStatus = activeReportId ? statusQuery.data : undefined;

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to reports"
            onClick={() => navigate("/reports")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Report Builder
            </h1>
            <p className="text-sm text-muted-foreground">
              Configure report filters, preview the results, and generate an export.
            </p>
          </div>
        </div>
        {templateQuery.data && (
          <Badge variant="secondary">Using {templateQuery.data.name}</Badge>
        )}
      </div>

      {templateQuery.isError && (
        <p role="alert" className="text-sm text-destructive">
          Could not load the selected template. You can still configure the report below.
        </p>
      )}
      {hasUnsupportedTemplateType && (
        <p role="alert" className="text-sm text-destructive">
          This template uses an unsupported report type. Choose a supported type before generating.
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle>Report configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="report-type">Report type</Label>
                  <select
                    id="report-type"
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
                  <Label htmlFor="report-format">Format</Label>
                  <select
                    id="report-format"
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
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="date-from">Date from</Label>
                  <Input
                    id="date-from"
                    type="date"
                    value={form.date_from}
                    onChange={(event) => updateForm("date_from", event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date-to">Date to</Label>
                  <Input
                    id="date-to"
                    type="date"
                    min={form.date_from || undefined}
                    value={form.date_to}
                    onChange={(event) => updateForm("date_to", event.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <select
                    id="department"
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    value={form.department}
                    onChange={(event) =>
                      updateForm("department", event.target.value)
                    }
                  >
                    <option value="">All departments</option>
                    <option value="ADM">Administration</option>
                    <option value="TRN">Transport</option>
                    <option value="HR">Human Resources</option>
                    <option value="IT">Information Technology</option>
                    <option value="FIN">Finance</option>
                    <option value="MKT">Marketing</option>
                    <option value="WRH">Warehouse</option>
                    <option value="MDL">Medical Logistics</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="client">
                    Client{isClientReport ? " (required)" : ""}
                  </Label>
                  <select
                    id="client"
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    required={isClientReport}
                    value={form.client}
                    onChange={(event) => updateForm("client", event.target.value)}
                  >
                    <option value="">
                      {clientsQuery.isPending
                        ? "Loading clients…"
                        : clientsQuery.isError
                          ? "Clients unavailable"
                          : isClientReport
                            ? "Choose a client"
                            : "All clients"}
                    </option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.client_name}
                      </option>
                    ))}
                  </select>
                  {clientsQuery.isError && (
                    <p role="alert" className="text-xs text-destructive">
                      Could not load client options.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="invoice-status">Invoice status</Label>
                  <select
                    id="invoice-status"
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    value={form.status}
                    onChange={(event) => updateForm("status", event.target.value)}
                  >
                    <option value="">All statuses</option>
                    <option value="draft">Draft</option>
                    <option value="submitted">Submitted</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                    <option value="critical_overdue">Critical overdue</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="job-type">Job type</Label>
                  <select
                    id="job-type"
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    value={form.job_type}
                    onChange={(event) => updateForm("job_type", event.target.value)}
                  >
                    <option value="">All job types</option>
                    <option value="sea">Sea clearing</option>
                    <option value="air">Air clearing</option>
                    <option value="transport">Transport</option>
                    <option value="packing">Packing &amp; moving</option>
                    <option value="car">Car hire</option>
                  </select>
                </div>
              </div>

              {isStaffReport && (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="created-by">Created by</Label>
                    <select
                      id="created-by"
                      className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                      value={form.created_by}
                      onChange={(event) => updateForm("created_by", event.target.value)}
                    >
                      <option value="">
                        {staffQuery.isPending ? "Loading staff…" : "All staff"}
                      </option>
                      {staff.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.full_name || member.email}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="user-id">Staff member</Label>
                    <select
                      id="user-id"
                      className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                      value={form.user_id}
                      onChange={(event) => updateForm("user_id", event.target.value)}
                    >
                      <option value="">
                        {staffQuery.isPending ? "Loading staff…" : "All staff"}
                      </option>
                      {staff.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.full_name || member.email}
                        </option>
                      ))}
                    </select>
                  </div>
                  {staffQuery.isError && (
                    <p role="alert" className="text-xs text-destructive md:col-span-2">
                      Could not load staff options.
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePreview}
                  disabled={
                    !canPreview ||
                    hasUnsupportedTemplateType ||
                    previewMutation.isPending ||
                    generateMutation.isPending
                  }
                >
                  {previewMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Eye className="mr-2 h-4 w-4" />
                  )}
                  Preview data
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTemplateDialogOpen(true)}
                >
                  <Save className="mr-2 h-4 w-4" />
                  Save as template
                </Button>
                <Button
                  type="submit"
                  disabled={
                    generateMutation.isPending || hasUnsupportedTemplateType
                  }
                >
                  {generateMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FileText className="mr-2 h-4 w-4" />
                  )}
                  {generateMutation.isPending ? "Starting…" : "Generate report"}
                </Button>
              </div>
              {!canPreview && (
                <p className="text-xs text-muted-foreground">
                  Preview is currently available for invoice and job reports.
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
            </CardHeader>
            <CardContent>
              {previewMutation.isPending ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading report preview…
                </div>
              ) : preview ? (
                <div className="space-y-4">
                  <div className="rounded-lg border bg-muted/30 p-4">
                    <p className="text-sm text-muted-foreground">Preview records</p>
                    <p className="mt-1 text-2xl font-semibold">{preview.record_count}</p>
                  </div>
                  {form.report_type === "invoice" && (
                    <p className="text-xs text-muted-foreground">
                      Invoice previews show at most 10 sample records.
                    </p>
                  )}
                  {preview.summary && Object.keys(preview.summary).length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium">Summary</h3>
                      <dl className="space-y-2">
                        {Object.entries(preview.summary).map(([key, value]) => (
                          <div key={key} className="flex justify-between gap-4 text-sm">
                            <dt className="text-muted-foreground">
                              {key.replaceAll("_", " ")}
                            </dt>
                            <dd className="text-right font-medium">
                              {typeof value === "object"
                                ? JSON.stringify(value)
                                : String(value)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                  {preview.sample_records && preview.sample_records.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium">Sample records</h3>
                      <div className="space-y-2">
                        {preview.sample_records.slice(0, 5).map((record, index) => (
                          <div
                            key={index}
                            className="rounded-md border p-3 text-xs text-muted-foreground"
                          >
                            {Object.entries(record)
                              .slice(0, 4)
                              .map(([key, value]) => `${key.replaceAll("_", " ")}: ${String(value)}`)
                              .join(" · ")}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                  Choose filters and preview the matching records before generating.
                </div>
              )}
            </CardContent>
          </Card>

          {activeReportId && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Report generation
                  {activeStatus && <Badge variant="secondary">{activeStatus.status}</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {statusQuery.isError ? (
                  <p role="alert" className="text-sm text-destructive">
                    Could not retrieve report status. Refresh the reports list to check progress.
                  </p>
                ) : activeStatus?.status === "completed" ? (
                  <>
                    <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Your report is ready.
                    </div>
                    <Button asChild>
                      <a href={reportsApi.downloadUrl(activeReportId)}>
                        <Download className="mr-2 h-4 w-4" />
                        Download report
                      </a>
                    </Button>
                  </>
                ) : activeStatus?.status === "failed" ? (
                  <div className="flex items-start gap-2 text-sm text-destructive">
                    <XCircle className="mt-0.5 h-4 w-4" />
                    <span>{activeStatus.error_message || "Report generation failed."}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Report is being generated. This panel updates automatically.
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {templateDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setTemplateDialogOpen(false);
          }}
        >
          <Card
            className="w-full max-w-lg"
            role="dialog"
            aria-modal="true"
            aria-labelledby="save-template-title"
          >
            <CardHeader>
              <CardTitle id="save-template-title">Save report template</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSaveTemplate}>
                <div className="space-y-2">
                  <Label htmlFor="template-name">Template name</Label>
                  <Input
                    id="template-name"
                    value={templateName}
                    onChange={(event) => setTemplateName(event.target.value)}
                    required
                    maxLength={255}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template-description">Description</Label>
                  <Textarea
                    id="template-description"
                    value={templateDescription}
                    onChange={(event) => setTemplateDescription(event.target.value)}
                    rows={3}
                  />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={templatePublic}
                    onChange={(event) => setTemplatePublic(event.target.checked)}
                  />
                  Make this template public
                </label>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setTemplateDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={templateMutation.isPending}>
                    {templateMutation.isPending ? "Saving…" : "Save template"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
