import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { Check, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { hrApi } from "../api";
import type { LeaveRequest } from "../types";

export default function LeaveApprovalsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ["pending-leave-requests"],
    queryFn: hrApi.pendingLeave,
  });
  const refreshLeaveData = () => {
    void queryClient.invalidateQueries({ queryKey: ["pending-leave-requests"] });
    void queryClient.invalidateQueries({ queryKey: ["leave-schedule"] });
    void queryClient.invalidateQueries({ queryKey: ["staff-summary"] });
    void queryClient.invalidateQueries({ queryKey: ["my-leave-balance"] });
  };
  const decisionMutation = useMutation({
    mutationFn: ({ id, decision }: { id: number; decision: "approve" | "reject" }) =>
      decision === "approve" ? hrApi.approveLeave(id) : hrApi.rejectLeave(id),
    onSuccess: (_, variables) => {
      toast.success(`Leave request ${variables.decision === "approve" ? "approved" : "rejected"}.`);
      refreshLeaveData();
    },
    onError: () => toast.error("Could not process this leave request."),
  });
  const requests = data?.results ?? [];

  return (
    <main className="container mx-auto space-y-6 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leave Approvals</h1>
          <p className="mt-1 text-sm text-muted-foreground">Review pending annual leave requests and approve or reject each request.</p>
        </div>
        <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>
          <RefreshCw className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </header>
      {isError ? (
        <div role="alert" className="rounded-lg border border-destructive/40 p-5 text-sm text-destructive">
          Pending leave requests could not be loaded. <Button variant="link" onClick={() => void refetch()}>Try again</Button>
        </div>
      ) : isLoading ? (
        <div className="h-40 animate-pulse rounded-lg bg-muted" />
      ) : requests.length ? (
        <section className="space-y-3">
          {requests.map((leave: LeaveRequest) => (
            <Card key={leave.id}>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle className="text-base">{leave.employee_name}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">{leave.department || "No department"} · {leave.leave_type.replaceAll("_", " ")}</p>
                </div>
                <Badge variant="secondary">Pending review</Badge>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1 text-sm">
                  <p>{format(parseISO(leave.start_date), "EEEE, MMM d, yyyy")} – {format(parseISO(leave.end_date), "EEEE, MMM d, yyyy")}</p>
                  <p className="text-muted-foreground">{leave.duration_days} working {leave.duration_days === 1 ? "day" : "days"} · Return due {format(parseISO(leave.due_date), "MMM d, yyyy")}</p>
                  {leave.reason && <p className="pt-1 text-muted-foreground">{leave.reason}</p>}
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={() => decisionMutation.mutate({ id: leave.id, decision: "approve" })}
                    disabled={decisionMutation.isPending}
                  >
                    <Check className="mr-2 size-4" /> Approve
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => decisionMutation.mutate({ id: leave.id, decision: "reject" })}
                    disabled={decisionMutation.isPending}
                  >
                    <X className="mr-2 size-4" /> Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      ) : (
        <Card><CardContent className="py-12 text-center text-sm text-muted-foreground">There are no leave requests awaiting approval.</CardContent></Card>
      )}
    </main>
  );
}
