import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table/DataTable";
import { useServerTable } from "@/hooks/useServerTable";
import { createInvoiceColumns } from "@/modules/Invoices/features/invoice.columns";
import type { InvoiceListItem } from "@/modules/Invoices/types";
import { invoiceApi } from "../api";
import { InvoiceDetailSheet } from "./new/InvoiceDetailSheet";

export default function InvoiceListPage() {
  const navigate = useNavigate();

  const [selectedInvoice, setSelectedInvoice] =
    useState<InvoiceListItem | null>(null);

  const {
    data,
    totalCount,
    pageCount,
    isLoading,
    isFetching,
    error,
    refetch,
    pagination,
    sorting,
    filters,
    setPagination,
    setSorting,
    setFilters,
  } = useServerTable<InvoiceListItem>({
    queryKey: ["invoices-list"],
    fetchFn: invoiceApi.list,
    initialSorting: [{ id: "created_at", desc: true }],
    initialPageSize: 10,
    initialFilters: {
      search: "",
      status: undefined,
      client: undefined,
    },
  });

  const columns = useMemo(
    () =>
      createInvoiceColumns({
        onView: (invoice) => setSelectedInvoice(invoice),
      }),
    [],
  );

  const renderActions = () => (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => refetch()}
        disabled={isLoading || isFetching}
        className="h-9 gap-1.5"
      >
        <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
        <span className="hidden sm:inline">Refresh</span>
      </Button>

      <Button size="sm" onClick={() => navigate("/invoices/new")}>
        New invoice
      </Button>
    </div>
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Invoices
        </h1>
        <p className="text-muted-foreground text-sm">
          Review invoice activity, payment state, and the latest billing
          records.
        </p>
      </div>

      <DataTable
        manual
        data={data}
        columns={columns}
        loading={isLoading || isFetching}
        error={error}
        pageCount={pageCount}
        totalCount={totalCount}
        pagination={pagination}
        sorting={sorting}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
        onRetry={refetch}
        emptyTitle="No invoices found"
        emptyDescription="Create your first invoice to start tracking billing activity."
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Search invoices"
              value={String(filters.search ?? "")}
              onChange={(event) => setFilters({ search: event.target.value })}
              className="h-9 w-full min-w-[220px] rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
        }
        actions={renderActions()}
      />
      <InvoiceDetailSheet
        invoiceNumber={selectedInvoice?.invoice_number ?? null}
        open={selectedInvoice !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedInvoice(null);
          }
        }}
      />
    </div>
  );
}
