import { useMemo, useState } from "react";
import { eachDayOfInterval, endOfYear, format, isWeekend, startOfDay, startOfYear } from "date-fns";
import type { DateRange } from "react-day-picker";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAppSelector } from "@/store/hooks";
import { hrApi } from "../api";
import type { LeaveRequest } from "../types";

function countWorkingDays(range: DateRange | undefined) {
  if (!range?.from || !range.to || range.to < range.from) return 0;
  return eachDayOfInterval({ start: range.from, end: range.to }).filter(
    (day) => !isWeekend(day),
  ).length;
}

function getRequestError(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { detail?: string; end_date?: string[]; start_date?: string[] }
      | undefined;
    return data?.end_date?.[0] ?? data?.start_date?.[0] ?? data?.detail;
  }
  return undefined;
}

export function LeaveRequestPanel() {
  const userId = useAppSelector((state) => state.auth.user?.id);
  const queryClient = useQueryClient();
  const year = new Date().getFullYear();
  const today = startOfDay(new Date());
  const yearStart = startOfYear(today);
  const yearEnd = endOfYear(today);
  const [range, setRange] = useState<DateRange | undefined>();
  const [calendarMonth, setCalendarMonth] = useState(today);
  const [reason, setReason] = useState("");
  const balanceQuery = useQuery({
    queryKey: ["my-leave-balance", year],
    queryFn: () => hrApi.leaveBalance(),
  });
  const leaveBalance = balanceQuery.data;

  const bookedDates = useMemo(
    () =>
      [
        ...(leaveBalance?.requests ?? []).filter(
          (leave) => leave.status === "pending" || leave.status === "approved",
        ),
        ...(leaveBalance?.unavailable_dates ?? []),
      ]
        .flatMap((leave) =>
          eachDayOfInterval({
            start: new Date(`${leave.start_date}T00:00:00`),
            end: new Date(`${leave.end_date}T00:00:00`),
          }),
        ),
    [leaveBalance],
  );
  const duration = countWorkingDays(range);
  const remaining = balanceQuery.data?.remaining_days ?? 0;
  const requestMutation = useMutation({
    mutationFn: () => {
      if (!userId || !range?.from || !range.to) {
        throw new Error("Select a start and end date for your leave.");
      }
      return hrApi.requestLeave({
        employee: Number(userId),
        leave_type: "annual",
        start_date: format(range.from, "yyyy-MM-dd"),
        end_date: format(range.to, "yyyy-MM-dd"),
        reason: reason.trim(),
      });
    },
    onSuccess: () => {
      setRange(undefined);
      setReason("");
      toast.success("Leave request submitted for HR approval.");
      void queryClient.invalidateQueries({ queryKey: ["my-leave-balance", year] });
      void queryClient.invalidateQueries({ queryKey: ["leave-schedule"] });
      void queryClient.invalidateQueries({ queryKey: ["staff-summary"] });
      void queryClient.invalidateQueries({ queryKey: ["pending-leave-requests"] });
    },
    onError: (error) => {
      toast.error(getRequestError(error) ?? "Could not submit your leave request.");
    },
  });
  const cancelMutation = useMutation({
    mutationFn: (id: number) => hrApi.cancelLeave(id),
    onSuccess: () => {
      toast.success("Pending leave request cancelled.");
      void queryClient.invalidateQueries({ queryKey: ["my-leave-balance", year] });
      void queryClient.invalidateQueries({ queryKey: ["leave-schedule"] });
      void queryClient.invalidateQueries({ queryKey: ["staff-summary"] });
      void queryClient.invalidateQueries({ queryKey: ["pending-leave-requests"] });
    },
    onError: (error) => {
      toast.error(getRequestError(error) ?? "Could not cancel this leave request.");
    },
  });
  const submitRequest = () => requestMutation.mutate();

  return (
    <section className="grid gap-6 border-b border-border pb-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">
      <div>
        <div className="flex items-center gap-2 text-base font-semibold">
          <CalendarDays className="size-4 text-muted-foreground" /> Annual leave
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Request up to 10 working days per calendar year. Split the allowance across separate requests; unused days do not carry over.
        </p>
      </div>
      <div className="space-y-5">
        {balanceQuery.isError ? (
          <div role="alert" className="rounded-lg border border-destructive/40 p-4 text-sm text-destructive">
            Your leave balance could not be loaded.
            <Button variant="link" onClick={() => void balanceQuery.refetch()}>
              <RefreshCw className="mr-1 size-3" /> Try again
            </Button>
          </div>
        ) : (
          <>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Your {year} balance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div><p className="text-2xl font-semibold">{balanceQuery.data?.allowance_days ?? 10}</p><p className="text-xs text-muted-foreground">Allowance</p></div>
                  <div><p className="text-2xl font-semibold">{balanceQuery.data?.used_days ?? 0}</p><p className="text-xs text-muted-foreground">Requested / approved</p></div>
                  <div><p className="text-2xl font-semibold text-primary">{remaining}</p><p className="text-xs text-muted-foreground">Working days left</p></div>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Weekends are excluded from the allowance. Pending requests reserve days until approved, rejected, or cancelled.
                </p>
              </CardContent>
            </Card>

            <div className="grid gap-5 lg:grid-cols-[auto_1fr]">
              <Card>
                <CardContent className="p-3">
                  <Calendar
                    mode="range"
                    month={calendarMonth}
                    onMonthChange={setCalendarMonth}
                    selected={range}
                    onSelect={setRange}
                    excludeDisabled
                    disabled={[
                      { before: yearStart },
                      { after: yearEnd },
                      { before: today },
                      ...bookedDates,
                    ]}
                    modifiers={{ booked: bookedDates }}
                    modifiersClassNames={{ booked: "bg-muted text-muted-foreground line-through" }}
                  />
                </CardContent>
              </Card>
              <div className="space-y-4">
                <div className="rounded-lg border p-4 text-sm">
                  <p className="font-medium">
                    {range?.from
                      ? `${format(range.from, "MMM d, yyyy")}${range.to ? ` – ${format(range.to, "MMM d, yyyy")}` : " – select an end date"}`
                      : "Select your leave start and end dates on the calendar."}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    {duration} working {duration === 1 ? "day" : "days"} selected
                    {duration > remaining ? `; only ${remaining} remain` : ""}
                  </p>
                </div>
                <label className="grid gap-2 text-sm font-medium" htmlFor="leave-reason">
                  Reason <span className="font-normal text-muted-foreground">(optional)</span>
                  <Input id="leave-reason" value={reason} maxLength={500} onChange={(event) => setReason(event.target.value)} placeholder="Add a note for HR" />
                </label>
                <Button
                  type="button"
                  onClick={submitRequest}
                  disabled={
                    balanceQuery.isLoading ||
                    requestMutation.isPending ||
                    !userId ||
                    !range?.from ||
                    !range.to ||
                    duration < 1 ||
                    duration > remaining
                  }
                >
                  {requestMutation.isPending ? "Submitting..." : "Submit leave request"}
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold">Your leave requests</h3>
              {balanceQuery.data?.requests.length ? (
                balanceQuery.data.requests.map((leave: LeaveRequest) => (
                  <article key={leave.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{format(new Date(`${leave.start_date}T00:00:00`), "MMM d")} – {format(new Date(`${leave.end_date}T00:00:00`), "MMM d, yyyy")}</p>
                      <p className="text-sm text-muted-foreground">{leave.duration_days} working {leave.duration_days === 1 ? "day" : "days"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={leave.status === "approved" ? "default" : leave.status === "rejected" ? "destructive" : "secondary"}>{leave.status}</Badge>
                      {leave.status === "pending" && (
                        <Button type="button" variant="outline" size="sm" onClick={() => cancelMutation.mutate(leave.id)} disabled={cancelMutation.isPending}>
                          Cancel
                        </Button>
                      )}
                    </div>
                  </article>
                ))
              ) : (
                <p className="rounded-lg border p-4 text-sm text-muted-foreground">No leave requests recorded for {year} yet.</p>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
