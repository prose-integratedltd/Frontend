import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { reportsApi } from "../api";

export default function ReportsCreatePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    report_type: "invoice",
    format: "pdf",
    status: "pending",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      await reportsApi.create({
        title: form.title,
        report_type: form.report_type,
        format: form.format as "pdf" | "excel" | "csv",
        status: form.status as "pending" | "processing" | "completed" | "failed",
        parameters: {},
      });
      navigate("/reports");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/reports")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to reports
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Create report</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report details</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium">Title</label>
              <input
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                required
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Type</label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.report_type}
                  onChange={(event) => setForm((prev) => ({ ...prev, report_type: event.target.value }))}
                >
                  <option value="invoice">Invoice</option>
                  <option value="job">Job</option>
                  <option value="client">Client</option>
                  <option value="staff">Staff</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Format</label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={form.format}
                  onChange={(event) => setForm((prev) => ({ ...prev, format: event.target.value }))}
                >
                  <option value="pdf">PDF</option>
                  <option value="excel">Excel</option>
                  <option value="csv">CSV</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Initial status</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.status}
                onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
              >
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Create report"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
