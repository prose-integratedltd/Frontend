import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, Plus, RefreshCw } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DataTable } from "@/components/data-table";
import { useServerTable } from "@/hooks/useServerTable";
import { reportsApi } from "../api";
import { REPORT_TYPES, type GeneratedReport, type ReportStatus } from "../types";

const statusVariant: Record<
  ReportStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "outline",
  processing: "secondary",
  completed: "default",
  failed: "destructive",
};

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleString() : "—";

export default function ReportsListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: number) => reportsApi.delete(id),
    onSuccess: () => {
      toast.success("Report deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["reports-list"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["reports-summary"] });
    },
    onError: () => toast.error("Could not delete report. Please try again."),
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
  } = useServerTable<GeneratedReport>({
    queryKey: ["reports-list"],
    fetchFn: reportsApi.list,
    initialSorting: [{ id: "generated_at", desc: true }],
    initialPageSize: 10,
  });

  const columns = useMemo<ColumnDef<GeneratedReport>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Report",
        cell: ({ row }) => (
          <div className="min-w-40">
            <button
              type="button"
              className="text-left font-medium text-foreground hover:text-primary"
              onClick={() => navigate(`/reports/${row.original.id}`)}
            >
              {row.original.title}
            </button>
            <p className="mt-1 text-xs text-muted-foreground">
              {row.original.report_type.replaceAll("_", " ")}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={statusVariant[row.original.status]}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: "format",
        header: "Format",
        cell: ({ row }) => row.original.format.toUpperCase(),
      },
      {
        accessorKey: "generated_at",
        header: "Generated",
        cell: ({ row }) => formatDate(row.original.generated_at),
      },
      {
        accessorKey: "record_count",
        header: "Records",
        cell: ({ row }) => row.original.record_count.toLocaleString(),
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            {row.original.status === "completed" && (
              <Button
                asChild
                variant="ghost"
                size="icon"
                aria-label={`Download ${row.original.title}`}
              >
                <a href={reportsApi.downloadUrl(row.original.id)}>
                  <Download className="h-4 w-4" />
                </a>
              </Button>
            )}
            <Permission permission={PERMISSIONS.REPORTS_DELETE}>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => {
                  if (window.confirm(`Delete "${row.original.title}"?`)) {
                    deleteMutation.mutate(row.original.id);
                  }
                }}
                disabled={deleteMutation.isPending}
              >
                Delete
              </Button>
            </Permission>
          </div>
        ),
      },
    ],
    [deleteMutation, navigate],
  );

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground">
            Browse report history, check generation status, and download completed files.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Permission permission={PERMISSIONS.REPORTS_CREATE}>
            <Button size="sm" onClick={() => navigate("/reports/new")}>
              <Plus className="mr-2 h-4 w-4" />
              New report
            </Button>
          </Permission>
        </div>
      </div>

      <DataTable
        manual
        data={data}
        columns={columns}
        loading={isLoading || isFetching}
        error={error ? (error as Error) : null}
        pageCount={pageCount}
        totalCount={totalCount}
        pagination={pagination}
        sorting={sorting}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
        onRetry={refetch}
        toolbar={
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-48 flex-1 space-y-1">
              <label htmlFor="report-search" className="text-xs font-medium text-muted-foreground">
                Search
              </label>
              <Input
                id="report-search"
                placeholder="Title or report type"
                value={String(filters.search ?? "")}
                onChange={(event) => setFilters({ search: event.target.value })}
              />
            </div>
            <div className="min-w-36 space-y-1">
              <label htmlFor="report-status" className="text-xs font-medium text-muted-foreground">
                Status
              </label>
              <select
                id="report-status"
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                value={String(filters.status ?? "")}
                onChange={(event) =>
                  setFilters({ status: event.target.value || undefined })
                }
              >
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
              </select>
            </div>
            <div className="min-w-44 space-y-1">
              <label htmlFor="report-type-filter" className="text-xs font-medium text-muted-foreground">
                Type
              </label>
              <select
                id="report-type-filter"
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                value={String(filters.report_type ?? "")}
                onChange={(event) =>
                  setFilters({ report_type: event.target.value || undefined })
                }
              >
                <option value="">All types</option>
                {REPORT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <Button type="button" variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        }
      />
    </div>
  );
}
