import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock3,
  ListOrdered,
  ShieldCheck,
  UserRoundCog,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { invoiceApi } from "@/modules/Invoices/api";
import type { Invoice, InvoiceApprovalStepStatus } from "@/modules/Invoices/types";
import { useAppSelector } from "@/store/hooks";

interface InvoiceApprovalPanelProps {
  invoice: Invoice;
}

const stepStyles: Record<InvoiceApprovalStepStatus, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200",
  waiting: "border-border bg-muted text-muted-foreground",
  approved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
  rejected: "border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-200",
};

function errorMessage(error: unknown) {
  const responseData = (error as { response?: { data?: Record<string, unknown> } })
    .response?.data;
  const detail = responseData?.detail ?? responseData?.approval ?? responseData?.approvers;
  if (Array.isArray(detail)) return detail.join(" ");
  if (typeof detail === "string") return detail;
  return "The approval request could not be completed.";
}

export function InvoiceApprovalPanel({ invoice }: InvoiceApprovalPanelProps) {
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);
  const [approverOrder, setApproverOrder] = useState<number[]>([]);
  const [nextApprover, setNextApprover] = useState("");
  const [comment, setComment] = useState("");
  const workflowKey = ["invoice-approval-workflow", invoice.invoice_number];

  const workflowQuery = useQuery({
    queryKey: workflowKey,
    queryFn: () => invoiceApi.approvalWorkflow(invoice.invoice_number),
  });
  const approversQuery = useQuery({
    queryKey: ["invoice-approvers"],
    queryFn: invoiceApi.approvers,
    enabled: Boolean(
      workflowQuery.data?.can_configure || workflowQuery.data?.can_reassign,
    ),
  });

  const refreshApprovalData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: workflowKey }),
      queryClient.invalidateQueries({ queryKey: ["invoices", invoice.invoice_number] }),
      queryClient.invalidateQueries({ queryKey: ["invoices-list"] }),
      queryClient.invalidateQueries({ queryKey: ["invoice-approval-queue"] }),
    ]);
  };

  const startMutation = useMutation({
    mutationFn: () =>
      invoiceApi.startApprovalWorkflow(invoice.invoice_number, approverOrder),
    onSuccess: async () => {
      setApproverOrder([]);
      setNextApprover("");
      await refreshApprovalData();
      toast.success("Approval workflow started.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const decisionMutation = useMutation({
    mutationFn: (decision: "approve" | "reject") =>
      invoiceApi.decideApproval(invoice.invoice_number, decision, comment),
    onSuccess: async (_workflow, decision) => {
      setComment("");
      await refreshApprovalData();
      toast.success(decision === "approve" ? "Approval recorded." : "Invoice rejected.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const reassignMutation = useMutation({
    mutationFn: ({ step, approver }: { step: number; approver: number }) =>
      invoiceApi.reassignApproval(invoice.invoice_number, step, approver),
    onSuccess: refreshApprovalData,
    onError: (error) => toast.error(errorMessage(error)),
  });

  const workflow = workflowQuery.data;
  const approvers = approversQuery.data ?? [];
  const canStart =
    invoice.status !== "paid" &&
    invoice.status !== "cancelled" &&
    workflow?.can_configure &&
    ["not_started", "rejected", "changes_requested"].includes(
      workflow.approval_status,
    );
  const isMutating =
    startMutation.isPending || decisionMutation.isPending || reassignMutation.isPending;

  const addApprover = () => {
    const approverId = Number(nextApprover);
    if (approverId && !approverOrder.includes(approverId)) {
      setApproverOrder((current) => [...current, approverId]);
      setNextApprover("");
    }
  };

  const moveApprover = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= approverOrder.length) return;
    setApproverOrder((current) => {
      const next = [...current];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next;
    });
  };

  if (workflowQuery.isLoading) {
    return <div className="h-28 animate-pulse rounded-lg border border-border bg-muted/50" />;
  }
  if (workflowQuery.isError || !workflow) {
    return (
      <section className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        Approval workflow could not be loaded.
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-teal-700 dark:text-teal-300" />
          <div>
            <h2 className="font-semibold text-foreground">Approval workflow</h2>
            <p className="text-xs text-muted-foreground">
              {workflow.current_version
                ? `Workflow version ${workflow.current_version}`
                : "No approval chain yet"}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="capitalize">
          {workflow.approval_status.replaceAll("_", " ")}
        </Badge>
      </div>

      {workflow.approval_status === "changes_requested" && (
        <div className="border-b border-amber-500/20 bg-amber-500/5 px-5 py-3 text-sm text-amber-900 dark:text-amber-100">
          Invoice details changed after this approval round. Submit the updated invoice for a new review.
        </div>
      )}

      {canStart && (
        <div className="space-y-4 border-b border-border p-5">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              {workflow.approval_status === "not_started"
                ? "Choose the approval chain"
                : "Start a new approval round"}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Approvers review in this order. The invoice is locked for sending until each step is approved.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select value={nextApprover} onValueChange={setNextApprover}>
              <SelectTrigger className="w-full sm:max-w-sm" aria-label="Choose an approver">
                <SelectValue placeholder="Select next approver" />
              </SelectTrigger>
              <SelectContent>
                {approvers
                  .filter((approver) => !approverOrder.includes(approver.id))
                  .map((approver) => (
                    <SelectItem key={approver.id} value={String(approver.id)}>
                      {approver.name} ({approver.email})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <Button type="button" variant="outline" onClick={addApprover} disabled={!nextApprover}>
              <ListOrdered className="size-4" />
              Add to chain
            </Button>
          </div>
          {approverOrder.length > 0 && (
            <ol className="divide-y divide-border rounded-md border border-border">
              {approverOrder.map((approverId, index) => {
                const approver = approvers.find((item) => item.id === approverId);
                return (
                  <li key={approverId} className="flex items-center gap-3 px-3 py-2.5">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {approver?.name ?? "Approver"}
                      <span className="ml-2 text-xs text-muted-foreground">{approver?.email}</span>
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Move ${approver?.name ?? "approver"} up`}
                      disabled={index === 0}
                      onClick={() => moveApprover(index, -1)}
                    >
                      <ArrowUp className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Move ${approver?.name ?? "approver"} down`}
                      disabled={index === approverOrder.length - 1}
                      onClick={() => moveApprover(index, 1)}
                    >
                      <ArrowDown className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${approver?.name ?? "approver"}`}
                      onClick={() => setApproverOrder((current) => current.filter((id) => id !== approverId))}
                    >
                      <X className="size-4" />
                    </Button>
                  </li>
                );
              })}
            </ol>
          )}
          <Button onClick={() => startMutation.mutate()} disabled={!approverOrder.length || isMutating}>
            <ShieldCheck className="size-4" />
            Start approval
          </Button>
        </div>
      )}

      {workflow.steps.length > 0 && (
        <div className="divide-y divide-border">
          {workflow.steps.map((step) => (
            <div key={step.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
              <span className={`grid size-8 shrink-0 place-items-center rounded-full border text-xs font-semibold ${stepStyles[step.status]}`}>
                {step.status === "approved" ? <Check className="size-4" /> : step.sequence}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  {step.sequence}. {step.approver_name}
                </p>
                <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                  {step.status}
                  {step.decided_at ? ` on ${new Date(step.decided_at).toLocaleString()}` : ""}
                </p>
                {step.comment && (
                  <p className="mt-2 text-sm text-muted-foreground">{step.comment}</p>
                )}
              </div>
              {workflow.can_reassign && step.status !== "approved" && step.status !== "rejected" && (
                <Select
                  value={String(step.approver)}
                  onValueChange={(value) =>
                    reassignMutation.mutate({ step: step.id, approver: Number(value) })
                  }
                  disabled={isMutating}
                >
                  <SelectTrigger className="w-full sm:w-56" aria-label={`Reassign step ${step.sequence}`}>
                    <UserRoundCog className="size-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {approvers.map((approver) => (
                      <SelectItem key={approver.id} value={String(approver.id)}>
                        {approver.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          ))}
        </div>
      )}

      {workflow.can_decide && (
        <div className="space-y-3 border-t border-border p-5">
          <label htmlFor="invoice-approval-comment" className="text-sm font-medium">
            Decision comment
          </label>
          <Textarea
            id="invoice-approval-comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Add review notes or a reason for rejection"
            rows={3}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => decisionMutation.mutate("approve")}
              disabled={isMutating}
            >
              <Check className="size-4" />
              Approve step
            </Button>
            <Button
              variant="destructive"
              onClick={() => decisionMutation.mutate("reject")}
              disabled={isMutating || !comment.trim()}
            >
              <X className="size-4" />
              Reject invoice
            </Button>
          </div>
        </div>
      )}

      {workflow.events.length > 0 && (
        <details className="border-t border-border">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-sm font-medium text-foreground">
            <Clock3 className="size-4 text-muted-foreground" />
            Approval history ({workflow.events.length})
          </summary>
          <ol className="space-y-3 px-5 pb-5">
            {[...workflow.events].reverse().map((event) => (
              <li key={event.id} className="flex gap-3 text-sm">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-teal-700 dark:bg-teal-300" />
                <div className="min-w-0">
                  <p className="font-medium capitalize text-foreground">
                    {event.action.replaceAll("_", " ")} <span className="font-normal text-muted-foreground">by {event.actor_name ?? "System"}</span>
                  </p>
                  {event.comment && <p className="mt-0.5 text-muted-foreground">{event.comment}</p>}
                  {event.previous_approver_name && event.new_approver_name && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {event.previous_approver_name} reassigned to {event.new_approver_name}
                    </p>
                  )}
                  <time className="mt-1 block text-xs text-muted-foreground">
                    {new Date(event.created_at).toLocaleString()}
                  </time>
                </div>
              </li>
            ))}
          </ol>
        </details>
      )}

      {user?.is_staff && workflow.approval_status === "approved" && (
        <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
          All current workflow steps are approved. Any invoice content change requires a new approval round.
        </p>
      )}
    </section>
  );
}