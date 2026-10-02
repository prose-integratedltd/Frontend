import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCw } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DataTable } from "@/components/data-table";
import { useServerTable } from "@/hooks/useServerTable";
import { reportsApi } from "../api";
import type { GeneratedReport } from "../types";

export default function ReportsListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id: number) => reportsApi.delete(id),
    onSuccess: () => {
      toast.success("Report deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["reports-list"] });
    },
    onError: () => {
      toast.error("Failed to delete report.");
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
    setPagination,
    setSorting,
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
        header: "Title",
        cell: ({ row }) => (
          <button
            type="button"
            className="font-medium text-left text-foreground hover:text-primary"
            onClick={() => navigate(`/reports/${row.original.id}`)}
          >
            {row.original.title}
          </button>
        ),
      },
      {
        accessorKey: "report_type",
        header: "Type",
        cell: ({ row }) => row.original.report_type,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => row.original.status,
      },
      {
        accessorKey: "format",
        header: "Format",
        cell: ({ row }) => row.original.format.toUpperCase(),
      },
      {
        accessorKey: "generated_at",
        header: "Generated",
        cell: ({ row }) =>
          row.original.generated_at
            ? new Date(row.original.generated_at).toLocaleString()
            : "—",
      },
      {
        accessorKey: "record_count",
        header: "Rows",
        cell: ({ row }) => row.original.record_count,
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <Permission permission={PERMISSIONS.REPORTS_DELETE}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => deleteMutation.mutate(row.original.id)}
              disabled={deleteMutation.isPending}
            >
              Delete
            </Button>
          </Permission>
        ),
      },
    ],
    [deleteMutation.isPending, navigate],
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground">Browse and manage generated reports.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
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
      />
    </div>
  );
}
