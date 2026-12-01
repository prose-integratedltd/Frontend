import { useState, type FormEvent } from "react";
import { CalendarClock, Clock3, Pause, Play, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { reportsApi } from "../api";
import {
  REPORT_FORMATS,
  REPORT_TYPES,
  type ReportOutputFormat,
  type ReportFrequency,
  type ReportType,
  type ScheduledReport,
  type ScheduledReportCreatePayload,
} from "../types";

const initialForm = (): ScheduledReportCreatePayload => {
  const nextRun = new Date(Date.now() + 24 * 60 * 60 * 1000);
  nextRun.setMinutes(nextRun.getMinutes() - nextRun.getTimezoneOffset());
  return {
    name: "",
    report_type: "invoice",
    format: "pdf",
    frequency: "weekly",
    next_run: nextRun.toISOString().slice(0, 16),
    parameters: {},
    is_active: true,
  };
};

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleString() : "Never";

export default function ReportsScheduledPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ScheduledReportCreatePayload>(initialForm);
  const schedulesQuery = useQuery<ScheduledReport[]>({
    queryKey: ["scheduled-reports"],
    queryFn: async () => {
      const result = await reportsApi.listScheduledReports({ page_size: 200 });
      return Array.isArray(result) ? result : result.results;
    },
  });

  const invalidateSchedules = () =>
    queryClient.invalidateQueries({ queryKey: ["scheduled-reports"] });

  const createMutation = useMutation({
    mutationFn: reportsApi.createScheduledReport,
    onSuccess: () => {
      toast.success("Scheduled report created.");
      setShowForm(false);
      setForm(initialForm());
      invalidateSchedules();
    },
    onError: (error) =>
      toast.error("Could not create schedule", {
        description: error instanceof Error ? error.message : "Please try again.",
      }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) =>
      reportsApi.updateScheduledReport(id, { is_active }),
    onSuccess: () => {
      toast.success("Schedule updated.");
      invalidateSchedules();
    },
    onError: () => toast.error("Could not update schedule. Please try again."),
  });

  const deleteMutation = useMutation({
    mutationFn: reportsApi.deleteScheduledReport,
    onSuccess: () => {
      toast.success("Schedule deleted.");
      invalidateSchedules();
    },
    onError: () => toast.error("Could not delete schedule. Please try again."),
  });

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createMutation.mutate({
      ...form,
      name: form.name.trim(),
      next_run: new Date(form.next_run).toISOString(),
    });
  };

  const updateForm = <K extends keyof ScheduledReportCreatePayload>(
    key: K,
    value: ScheduledReportCreatePayload[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Scheduled reports
          </h1>
          <p className="text-sm text-muted-foreground">
            Automate recurring report generation and manage upcoming runs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => schedulesQuery.refetch()}
            disabled={schedulesQuery.isFetching}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${schedulesQuery.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Permission permission={PERMISSIONS.REPORT_SCHEDULE_CREATE}>
            <Button size="sm" onClick={() => setShowForm((value) => !value)}>
              <Plus className="mr-2 h-4 w-4" />
              {showForm ? "Close form" : "New schedule"}
            </Button>
          </Permission>
        </div>
      </div>

      {showForm && (
        <Permission permission={PERMISSIONS.REPORT_SCHEDULE_CREATE}>
          <Card>
            <CardHeader>
              <CardTitle>Create scheduled report</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="grid gap-4 md:grid-cols-2" onSubmit={handleCreate}>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="schedule-name">Name</Label>
                  <Input
                    id="schedule-name"
                    value={form.name}
                    onChange={(event) => updateForm("name", event.target.value)}
                    required
                    maxLength={255}
                    placeholder="e.g. Weekly invoice summary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="schedule-type">Report type</Label>
                  <select
                    id="schedule-type"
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
                {form.report_type.startsWith("client") && (
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="schedule-client">Client ID</Label>
                    <Input
                      id="schedule-client"
                      type="number"
                      min="1"
                      required
                      value={String(form.parameters?.client ?? "")}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          parameters: {
                            ...current.parameters,
                            client: event.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="schedule-format">Format</Label>
                  <select
                    id="schedule-format"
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
                <div className="space-y-2">
                  <Label htmlFor="schedule-frequency">Frequency</Label>
                  <select
                    id="schedule-frequency"
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    value={form.frequency}
                    onChange={(event) =>
                      updateForm("frequency", event.target.value as ReportFrequency)
                    }
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="schedule-next-run">First run</Label>
                  <Input
                    id="schedule-next-run"
                    type="datetime-local"
                    value={form.next_run}
                    onChange={(event) => updateForm("next_run", event.target.value)}
                    required
                  />
                </div>
                <div className="flex justify-end gap-2 md:col-span-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Saving…" : "Save schedule"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </Permission>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Schedules</CardTitle>
        </CardHeader>
        <CardContent>
          {schedulesQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading scheduled reports…</p>
          ) : schedulesQuery.isError ? (
            <div className="space-y-3">
              <p role="alert" className="text-sm text-destructive">
                Could not load scheduled reports.
              </p>
              <Button variant="outline" size="sm" onClick={() => schedulesQuery.refetch()}>
                Try again
              </Button>
            </div>
          ) : schedulesQuery.data?.length ? (
            <div className="space-y-3">
              {schedulesQuery.data.map((schedule) => (
                <ScheduleRow
                  key={schedule.id}
                  schedule={schedule}
                  onToggle={() =>
                    updateMutation.mutate({
                      id: schedule.id,
                      is_active: !schedule.is_active,
                    })
                  }
                  onDelete={() => {
                    if (window.confirm(`Delete "${schedule.name}"?`)) {
                      deleteMutation.mutate(schedule.id);
                    }
                  }}
                  busy={updateMutation.isPending || deleteMutation.isPending}
                />
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <Clock3 className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">
                No scheduled reports yet.
              </p>
              <Permission permission={PERMISSIONS.REPORT_SCHEDULE_CREATE}>
                <Button className="mt-4" onClick={() => setShowForm(true)}>
                  Create your first schedule
                </Button>
              </Permission>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ScheduleRow({
  schedule,
  onToggle,
  onDelete,
  busy,
}: {
  schedule: ScheduledReport;
  onToggle: () => void;
  onDelete: () => void;
  busy: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="font-medium text-foreground">{schedule.name}</p>
        <p className="mt-1 text-sm capitalize text-muted-foreground">
          {schedule.report_type.replaceAll("_", " ")} · {schedule.frequency} ·{" "}
          {schedule.format.toUpperCase()}
        </p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <CalendarClock className="h-3.5 w-3.5" />
            Next: {formatDate(schedule.next_run)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3.5 w-3.5" />
            Last: {formatDate(schedule.last_run)}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant={schedule.is_active ? "default" : "secondary"}>
          {schedule.is_active ? "Active" : "Paused"}
        </Badge>
        <Permission permission={PERMISSIONS.REPORT_SCHEDULE_EDIT}>
          <Button
            variant="outline"
            size="sm"
            onClick={onToggle}
            disabled={busy}
            aria-label={`${schedule.is_active ? "Pause" : "Resume"} ${schedule.name}`}
          >
            {schedule.is_active ? (
              <Pause className="mr-2 h-4 w-4" />
            ) : (
              <Play className="mr-2 h-4 w-4" />
            )}
            {schedule.is_active ? "Pause" : "Resume"}
          </Button>
        </Permission>
        <Permission permission={PERMISSIONS.REPORT_SCHEDULE_DELETE}>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:text-destructive"
            onClick={onDelete}
            disabled={busy}
            aria-label={`Delete ${schedule.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </Permission>
      </div>
    </div>
  );
}
