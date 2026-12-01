import { useState } from "react";
import { FileText } from "lucide-react";
import { ActionModal } from "@/components/ActionModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { todosApi } from "../api";

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface TodoExportModalProps {
  today: string;
}

export function TodoExportModal({ today }: TodoExportModalProps) {
  const defaultFrom = new Date(`${today}T12:00:00`);
  defaultFrom.setDate(defaultFrom.getDate() - 29);
  const [open, setOpen] = useState(false);
  const [dateFrom, setDateFrom] = useState(localDate(defaultFrom));
  const [dateTo, setDateTo] = useState(today);
  const [includeDetail, setIncludeDetail] = useState(true);
  const [includeUsers, setIncludeUsers] = useState(true);
  const [error, setError] = useState("");

  const exportReport = async () => {
    if (!dateFrom || !dateTo) {
      setError("Choose both dates for the report.");
      return false;
    }

    const from = new Date(`${dateFrom}T00:00:00`);
    const to = new Date(`${dateTo}T00:00:00`);
    const days = Math.round((to.getTime() - from.getTime()) / 86_400_000);
    if (Number.isNaN(days) || days < 0) {
      setError("The start date must be on or before the end date.");
      return false;
    }
    if (days > 365) {
      setError("The report date range cannot exceed 365 days.");
      return false;
    }

    setError("");
    window.location.assign(
      todosApi.exportPdfUrl({
        date_from: dateFrom,
        date_to: dateTo,
        include_detail: includeDetail,
        include_users: includeUsers,
        scope: "me",
      }),
    );
    return true;
  };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <FileText className="mr-2 h-4 w-4" />
        Get report
      </Button>
      <ActionModal
        open={open}
        onOpenChange={setOpen}
        title="Export Todo PDF report"
        description="Choose a date range and report contents. The report includes your tasks."
        actionText="Download PDF"
        onConfirm={exportReport}
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="todo-report-from">From</Label>
              <Input
                id="todo-report-from"
                type="date"
                max={dateTo}
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="todo-report-to">To</Label>
              <Input
                id="todo-report-to"
                type="date"
                min={dateFrom}
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={includeDetail}
              onChange={(event) => setIncludeDetail(event.target.checked)}
            />
            Include task details
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={includeUsers}
              onChange={(event) => setIncludeUsers(event.target.checked)}
            />
            Include user breakdown
          </label>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
      </ActionModal>
    </>
  );
}
