import { useState } from "react";
import { ArrowLeft, Download, Eye, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { reportsApi } from "../api";

export default function ReportsBuilderPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    report_type: "invoice",
    format: "pdf",
    date_from: "",
    date_to: "",
    department: "",
    client: "",
    status: "",
    job_type: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState<any>(null);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePreview = async () => {
    const payload = {
      report_type: form.report_type,
      format: form.format,
      date_from: form.date_from,
      date_to: form.date_to,
      department: form.department,
      client: form.client,
      status: form.status,
      job_type: form.job_type,
    };

    try {
      const { data } = await (await import("@/api")).API.post("/reporting/preview/", payload);
      setPreview(data.data ?? null);
    } catch {
      setPreview(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const payload = {
        report_type: form.report_type,
        format: form.format,
        date_from: form.date_from,
        date_to: form.date_to,
        department: form.department,
        client: form.client,
        status: form.status,
        job_type: form.job_type,
      };

      await (await import("@/api")).API.post("/generated-reports/", payload);
      navigate("/reports");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/reports/dashboard")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Report Builder</h1>
            <p className="text-sm text-muted-foreground">Create a custom report with filters and output format.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle>Report configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Report type</Label>
                  <select
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                    value={form.report_type}
                    onChange={(event) => handleChange("report_type", event.target.value)}
                  >
                    <option value="invoice">Invoice</option>
                    <option value="job">Job</option>
                    <option value="client">Client</option>
                    <option value="staff">Staff</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>Format</Label>
                  <select
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                    value={form.format}
                    onChange={(event) => handleChange("format", event.target.value)}
                  >
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                    <option value="csv">CSV</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Date from</Label>
                  <Input type="date" value={form.date_from} onChange={(e) => handleChange("date_from", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Date to</Label>
                  <Input type="date" value={form.date_to} onChange={(e) => handleChange("date_to", e.target.value)} />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Input value={form.department} onChange={(e) => handleChange("department", e.target.value)} placeholder="Optional" />
                </div>
                <div className="space-y-2">
                  <Label>Client ID</Label>
                  <Input value={form.client} onChange={(e) => handleChange("client", e.target.value)} placeholder="Optional" />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <select
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                    value={form.status}
                    onChange={(event) => handleChange("status", event.target.value)}
                  >
                    <option value="">All statuses</option>
                    <option value="draft">Draft</option>
                    <option value="submitted">Submitted</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Job type</Label>
                  <select
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                    value={form.job_type}
                    onChange={(event) => handleChange("job_type", event.target.value)}
                  >
                    <option value="">All job types</option>
                    <option value="sea">Sea</option>
                    <option value="air">Air</option>
                    <option value="transport">Transport</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={handlePreview}>
                  <Eye className="mr-2 h-4 w-4" />
                  Preview
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                  {submitting ? "Creating…" : "Generate report"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            {!preview ? (
              <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                No dataset preview yet. Use Preview Data to inspect sample results.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg bg-muted p-3">
                  <span className="text-sm font-medium">Record count</span>
                  <span className="text-sm">{preview.record_count ?? 0}</span>
                </div>

                {preview.summary && (
                  <div className="space-y-2 text-sm">
                    <p className="font-medium">Summary</p>
                    <div className="rounded-lg border p-3">
                      <pre className="whitespace-pre-wrap break-words text-xs">{JSON.stringify(preview.summary, null, 2)}</pre>
                    </div>
                  </div>
                )}

                {preview.sample_records && preview.sample_records.length > 0 ? (
                  <div className="space-y-2 text-sm">
                    <p className="font-medium">Sample records</p>
                    <div className="rounded-lg border">
                      <pre className="max-h-80 overflow-auto p-3 text-xs">{JSON.stringify(preview.sample_records.slice(0, 5), null, 2)}</pre>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
