import { useMemo, useState } from "react";
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isWithinInterval, startOfDay } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { hrApi } from "../api";
import type { LeaveRequest } from "../types";

const statusVariant = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
  cancelled: "outline",
} as const;

export default function LeaveSchedulePage() {
  const [month, setMonth] = useState(() => new Date());
  const params = useMemo(() => ({
    page_size: "200",
    schedule: "true",
    start_date__lte: format(endOfMonth(month), "yyyy-MM-dd"),
    end_date__gte: format(startOfMonth(month), "yyyy-MM-dd"),
    ordering: "start_date",
  }), [month]);
  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ["leave-schedule", params],
    queryFn: () => hrApi.leaveSchedule(params),
  });
  const leaves = useMemo(() => data?.results ?? [], [data?.results]);
  const leaveDates = useMemo(
    () => leaves.flatMap((leave) =>
      eachDayOfInterval({
        start: parseISO(leave.start_date),
        end: parseISO(leave.end_date),
      }).map((day) => startOfDay(day)),
    ),
    [leaves],
  );
  const monthLeaves = leaves.filter((leave) =>
    isWithinInterval(parseISO(leave.start_date), {
      start: startOfMonth(month),
      end: endOfMonth(month),
    }) || isWithinInterval(parseISO(leave.end_date), {
      start: startOfMonth(month),
      end: endOfMonth(month),
    }) || (parseISO(leave.start_date) < startOfMonth(month) && parseISO(leave.end_date) > endOfMonth(month)),
  );

  return (
    <main className="container mx-auto space-y-6 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-bold tracking-tight">Leave Schedule</h1><p className="mt-1 text-sm text-muted-foreground">Calendar of leave dates, duration, return date, and approval status.</p></div>
        <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}><RefreshCw className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`} /> Refresh</Button>
      </header>
      {isError ? <p role="alert" className="rounded-lg border border-destructive/40 p-5 text-sm text-destructive">The leave schedule could not be loaded.</p> : (
        <section className="grid items-start gap-5 xl:grid-cols-[auto_1fr]">
          <Card>
            <CardContent className="p-3">
              <Calendar
                mode="single"
                month={month}
                onMonthChange={setMonth}
                modifiers={{ leave: leaveDates }}
                modifiersClassNames={{ leave: "rounded-md bg-primary/20 font-semibold text-primary" }}
              />
              <div className="flex items-center gap-2 px-3 pb-2 text-xs text-muted-foreground"><span className="size-3 rounded-sm bg-primary/20" /> Leave scheduled</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays className="size-5" /> Leave in {format(month, "MMMM yyyy")}</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {monthLeaves.length ? monthLeaves.map((leave: LeaveRequest) => (
                <article key={leave.id} className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-medium">{leave.employee_name}</h2>
                    <p className="text-sm text-muted-foreground">{leave.department || "No department"} · {leave.leave_type.replaceAll("_", " ")}</p>
                    {leave.reason && <p className="mt-1 text-sm text-muted-foreground">{leave.reason}</p>}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right text-sm">
                      <p>{format(parseISO(leave.start_date), "MMM d")} – {format(parseISO(leave.end_date), "MMM d, yyyy")}</p>
                      <p className="text-muted-foreground">{leave.duration_days} {leave.duration_days === 1 ? "day" : "days"} · Due {format(parseISO(leave.due_date), "MMM d, yyyy")}</p>
                    </div>
                    <Badge variant={statusVariant[leave.status]}>{leave.status}</Badge>
                  </div>
                </article>
              )) : <p className="py-8 text-center text-sm text-muted-foreground">No leave scheduled for this month.</p>}
            </CardContent>
          </Card>
        </section>
      )}
    </main>
  );
}
