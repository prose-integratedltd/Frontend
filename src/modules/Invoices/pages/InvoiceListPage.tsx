import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DataTable } from "@/components/data-table/DataTable";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useServerTable } from "@/hooks/useServerTable";
import { clientApi } from "@/modules/Clients/api";
import type { ClientListItem } from "@/modules/Clients/types";
import { JOB_TYPES } from "@/modules/Jobs/pages/job-types";
import { createInvoiceColumns } from "@/modules/Invoices/features/invoice.columns";
import type { InvoiceListItem } from "@/modules/Invoices/types";
import { invoiceApi } from "../api";
import { InvoiceDetailSheet } from "./InvoiceDetailSheet";

const invoiceStatuses = [
  ["draft", "Draft"],
  ["submitted", "Submitted"],
  ["paid", "Paid"],
  ["cancelled", "Cancelled"],
  ["overdue", "Overdue"],
  ["critical_overdue", "Critical overdue"],
] as const;

const invoiceCurrencies = ["NGN", "USD", "EUR", "GBP"] as const;

const invoiceDepartments = [
  ["ADM", "Administration"],
  ["TRN", "Transport"],
  ["HR", "Human Resources"],
  ["IT", "Information Technology"],
  ["FIN", "Finance"],
  ["MKT", "Marketing"],
  ["WRH", "Warehouse"],
  ["MDL", "Medical Logistics"],
  ["CC", "Customer Care"],
] as const;

export default function InvoiceListPage() {
  const navigate = useNavigate();
  const [selectedInvoice, setSelectedInvoice] = useState<string | null>(null);

  const clientsQuery = useQuery({
    queryKey: ["invoice-list-client-options"],
    queryFn: async () => {
      const clients: ClientListItem[] = [];
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        const response = await clientApi.list({ page, page_size: 200 });
        clients.push(...response.results);
        hasMore = Boolean(response.next);
        page += 1;
      }

      return clients;
    },
  });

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
    clearFilters,
  } = useServerTable<InvoiceListItem>({
    queryKey: ["invoices-list"],
    fetchFn: invoiceApi.list,
    initialSorting: [{ id: "created_at", desc: true }],
    initialPageSize: 10,
    initialFilters: {
      search: "",
    },
  });

  const columns = useMemo(
    () =>
      createInvoiceColumns({
        onView: (invoice) => setSelectedInvoice(invoice.invoice_number),
        onInvoiceClick: (invoice) =>
          navigate(`/invoices/${invoice.invoice_number}`),
      }),
    [navigate],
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

      <Permission permission={PERMISSIONS.INVOICES_CREATE}>
        <Button size="sm" onClick={() => navigate("/invoices/new")}>
          New invoice
        </Button>
      </Permission>
    </div>
  );

  const hasActiveFilters = Object.entries(filters).some(
    ([, value]) => value !== undefined && value !== null && value !== "",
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
            <Input
              aria-label="Search invoices"
              placeholder="Invoice, PO, client, or job ID"
              value={String(filters.search ?? "")}
              onChange={(event) => setFilters({ search: event.target.value })}
              className="h-9 w-full min-w-[220px] sm:w-64"
            />
            <Select
              value={String(filters.status ?? "ALL")}
              onValueChange={(value) =>
                setFilters({ status: value === "ALL" ? undefined : value })
              }
            >
              <SelectTrigger aria-label="Filter by status" className="h-9 w-40">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All statuses</SelectItem>
                {invoiceStatuses.map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={String(filters.client ?? "ALL")}
              onValueChange={(value) =>
                setFilters({
                  client: value === "ALL" ? undefined : Number(value),
                })
              }
              disabled={clientsQuery.isLoading || clientsQuery.isError}
            >
              <SelectTrigger aria-label="Filter by client" className="h-9 w-48">
                <SelectValue
                  placeholder={
                    clientsQuery.isError ? "Clients unavailable" : "All clients"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All clients</SelectItem>
                {(clientsQuery.data ?? []).map((client) => (
                  <SelectItem key={client.id} value={String(client.id)}>
                    {client.client_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={String(filters.currency ?? "ALL")}
              onValueChange={(value) =>
                setFilters({ currency: value === "ALL" ? undefined : value })
              }
            >
              <SelectTrigger
                aria-label="Filter by currency"
                className="h-9 w-36"
              >
                <SelectValue placeholder="All currencies" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All currencies</SelectItem>
                {invoiceCurrencies.map((currency) => (
                  <SelectItem key={currency} value={currency}>
                    {currency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={String(filters.job_type ?? "ALL")}
              onValueChange={(value) =>
                setFilters({ job_type: value === "ALL" ? undefined : value })
              }
            >
              <SelectTrigger
                aria-label="Filter by job type"
                className="h-9 w-44"
              >
                <SelectValue placeholder="All job types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All job types</SelectItem>
                {JOB_TYPES.map((jobType) => (
                  <SelectItem key={jobType.value} value={jobType.value}>
                    {jobType.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={String(filters.department ?? "ALL")}
              onValueChange={(value) =>
                setFilters({ department: value === "ALL" ? undefined : value })
              }
            >
              <SelectTrigger
                aria-label="Filter by department"
                className="h-9 w-48"
              >
                <SelectValue placeholder="All departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All departments</SelectItem>
                {invoiceDepartments.map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              aria-label="Filter by job ID"
              placeholder="Job ID"
              value={String(filters.job_id ?? "")}
              onChange={(event) =>
                setFilters({ job_id: event.target.value || undefined })
              }
              className="h-9 w-40"
            />
            <Input
              aria-label="Minimum invoice amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="Min amount"
              value={String(filters.min_amount ?? "")}
              onChange={(event) =>
                setFilters({
                  min_amount: event.target.value || undefined,
                })
              }
              className="h-9 w-36"
            />
            <Input
              aria-label="Maximum invoice amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="Max amount"
              value={String(filters.max_amount ?? "")}
              onChange={(event) =>
                setFilters({
                  max_amount: event.target.value || undefined,
                })
              }
              className="h-9 w-36"
            />
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Created from
              <Input
                aria-label="Created from"
                type="date"
                value={String(filters.created_after ?? "")}
                onChange={(event) =>
                  setFilters({
                    created_after: event.target.value || undefined,
                  })
                }
                className="h-9 w-40"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Created through
              <Input
                aria-label="Created through"
                type="date"
                value={String(filters.created_before ?? "")}
                onChange={(event) =>
                  setFilters({
                    created_before: event.target.value || undefined,
                  })
                }
                className="h-9 w-40"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Due from
              <Input
                aria-label="Due from"
                type="date"
                value={String(filters.due_after ?? "")}
                onChange={(event) =>
                  setFilters({ due_after: event.target.value || undefined })
                }
                className="h-9 w-40"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Due through
              <Input
                aria-label="Due through"
                type="date"
                value={String(filters.due_before ?? "")}
                onChange={(event) =>
                  setFilters({ due_before: event.target.value || undefined })
                }
                className="h-9 w-40"
              />
            </label>
            {clientsQuery.isError && (
              <span role="alert" className="text-sm text-destructive">
                Client filters could not be loaded.
              </span>
            )}
            {hasActiveFilters && (
              <Button
                variant="ghost"
                onClick={clearFilters}
                className="h-9 gap-1 px-3 text-sm text-muted-foreground"
              >
                Reset
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        }
        actions={renderActions()}
      />
      <InvoiceDetailSheet
        invoiceNumber={selectedInvoice}
        open={Boolean(selectedInvoice)}
        onOpenChange={(open) => {
          if (!open) setSelectedInvoice(null);
        }}
      />
    </div>
  );
}
