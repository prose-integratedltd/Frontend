import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCheck, Clock3, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { invoiceApi } from "@/modules/Invoices/api";
import type { Invoice } from "@/modules/Invoices/types";
import { formatCurrency } from "@/utils/formatters";

function QueueRow({ invoice }: { invoice: Invoice }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="grid w-full gap-3 border-b border-border px-4 py-4 text-left transition-colors last:border-b-0 hover:bg-muted/50 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto_auto] sm:items-center sm:px-5"
      onClick={() => navigate(`/invoices/${invoice.invoice_number}`)}
    >
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-foreground">
          {invoice.invoice_number}
        </span>
        <span className="mt-1 block truncate text-xs text-muted-foreground">
          {invoice.client_name ?? "No client"} | {invoice.description}
        </span>
      </span>
      <span className="text-sm text-muted-foreground">
        {formatCurrency(invoice.amount, invoice.currency)}
      </span>
      <Badge variant="outline" className="w-fit capitalize">
        {invoice.approval_status?.replaceAll("_", " ") ?? "pending"}
      </Badge>
      <ArrowRight className="hidden size-4 text-muted-foreground sm:block" aria-hidden="true" />
    </button>
  );
}

export default function InvoiceApprovalsPage() {
  const { data = [], isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["invoice-approval-queue"],
    queryFn: invoiceApi.approvalQueue,
  });

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-300">
            Finance workflow
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-foreground sm:text-3xl">
            Invoice approvals
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Invoices currently awaiting your decision.
          </p>
        </div>
        <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>
          <RefreshCw className={isFetching ? "size-4 animate-spin" : "size-4"} />
          Refresh
        </Button>
      </header>

      <section className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock3 className="size-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">Waiting for review</h2>
          </div>
          <Badge variant="secondary">{data.length}</Badge>
        </div>
        {isLoading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : isError ? (
          <div className="px-5 py-12 text-center text-sm text-destructive">
            Unable to load approval requests.
          </div>
        ) : data.length ? (
          data.map((invoice) => <QueueRow key={invoice.invoice_number} invoice={invoice} />)
        ) : (
          <div className="flex min-h-48 flex-col items-center justify-center px-5 text-center">
            <CheckCheck className="size-8 text-emerald-700 dark:text-emerald-300" />
            <h3 className="mt-3 text-sm font-semibold text-foreground">All caught up</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              No invoices are waiting for your approval.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}