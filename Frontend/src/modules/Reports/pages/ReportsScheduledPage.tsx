import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, Clock3, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { reportsApi } from "../api";
import type { ScheduledReport } from "../types";

export default function ReportsScheduledPage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    report_type: "invoice",
    format: "pdf",
    frequency: "daily",
    next_run: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
  });

  const { data, isLoading, refetch } = useQuery<ScheduledReport[]>({
    queryKey: ["scheduled-reports"],
    queryFn: async () => {
      const result = await reportsApi.listScheduledReports();
      return Array.isArray(result) ? result : result.results ?? [];
    },
  });

  const schedules = useMemo(() => data ?? [], [data]);

  const handleCreate = async () => {
    await reportsApi.createScheduledReport({
      name: form.name,
      report_type: form.report_type,
      format: form.format as any,
      frequency: form.frequency as any,
      next_run: form.next_run,
      parameters: {},
      is_active: true,
    });
    setShowForm(false);
    refetch();
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Scheduled Reports</h1>
          <p className="text-sm text-muted-foreground">Automate report delivery on recurring schedules.</p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Permission permission={PERMISSIONS.REPORT_SCHEDULE_CREATE}>
            <Button size="sm" onClick={() => setShowForm((prev) => !prev)}>
              <Plus className="mr-2 h-4 w-4" />
              New schedule
            </Button>
          </Permission>
        </div>
      </div>

      {showForm && (
        <Permission permission={PERMISSIONS.REPORT_SCHEDULE_CREATE}>
        <Card>
          <CardHeader>
            <CardTitle>Create schedule</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Report type</Label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2" value={form.report_type} onChange={(e) => setForm((prev) => ({ ...prev, report_type: e.target.value }))}>
                <option value="invoice">Invoice</option>
                <option value="job">Job</option>
                <option value="client">Client</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Format</Label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2" value={form.format} onChange={(e) => setForm((prev) => ({ ...prev, format: e.target.value }))}>
                <option value="pdf">PDF</option>
                <option value="excel">Excel</option>
                <option value="csv">CSV</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Frequency</Label>
              <select className="w-full rounded-md border border-input bg-background px-3 py-2" value={form.frequency} onChange={(e) => setForm((prev) => ({ ...prev, frequency: e.target.value }))}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Next run</Label>
              <Input type="datetime-local" value={form.next_run} onChange={(e) => setForm((prev) => ({ ...prev, next_run: e.target.value }))} />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <Button onClick={handleCreate}>Save schedule</Button>
            </div>
          </CardContent>
        </Card>
        </Permission>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Active schedules</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading scheduled reports…</p>
          ) : schedules.length === 0 ? (
            <p className="text-sm text-muted-foreground">No scheduled reports found.</p>
          ) : (
            <div className="space-y-3">
              {schedules.map((schedule) => (
                <div key={schedule.id} className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-medium text-foreground">{schedule.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {schedule.report_type} • {schedule.frequency} • {schedule.format.toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={schedule.is_active ? "default" : "secondary"}>{schedule.is_active ? "Active" : "Paused"}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {schedule.next_run ? new Date(schedule.next_run).toLocaleString() : "—"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
