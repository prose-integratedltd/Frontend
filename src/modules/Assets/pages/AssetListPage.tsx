import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Plus, RefreshCw } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { type ColumnDef } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DeleteButton } from "@/components/DeleteButton";
import { DataTable } from "@/components/data-table";
import { assetApi } from "../api";
import type { AssetListItem } from "../types";
import { useServerTable } from "@/hooks/useServerTable";
import { AssetsToolbar } from "../features/AssetToolbar";

export default function AssetListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (assetId: number) => assetApi.delete(assetId),
    onSuccess: () => {
      toast.success("Asset deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["assets-list"] });
    },
    onError: () => {
      toast.error("Failed to delete asset.", {
        description: "Please try again later.",
      });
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
  } = useServerTable<AssetListItem>({
    queryKey: ["assets-list"],
    fetchFn: async (params) => assetApi.list(params),
    initialSorting: [{ id: "ASSIGNED", desc: false }],
    initialPageSize: 10,
    initialFilters: {
      search: "",
    },
  });


  const columns = useMemo<ColumnDef<AssetListItem>[]>(
    () => [
      {
        accessorKey: "asset_id",
        header: "Asset ID",
        cell: ({ row }) => (
          <Button
            className="hover:text-primary"
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/assets/${row.original.id}`)}
          >
            <span className="font-semibold">{row.original.asset_id}</span>
          </Button>
        ),
      },
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-foreground">
              {row.original.name}
            </div>
            <div className="text-xs text-muted-foreground">
              {row.original.category || "—"}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider">
            {row.original.status}
          </span>
        ),
        enableSorting: true,
      },
      {
        accessorKey: "condition",
        header: "Condition",
        cell: ({ row }) => (
          <span className="text-xs capitalize">
            {row.original.condition.toLowerCase()}
          </span>
        ),
      },
      {
        accessorKey: "assigned_to",
        header: "Assigned To",
        cell: ({ row }) => (
          <div className="text-right">{row.original.assigned_to?.username}</div>
        ),
        enableSorting: true,
      },
      {
        accessorKey: "purchase_cost",
        header: "Cost",
        cell: ({ row }) =>
          `N${parseFloat(row.original.purchase_cost || "0").toFixed(2)}`,
      },
      {
        accessorKey: "created_by",
        header: "Created By",
        cell: ({ row }) => (
          <div className="text-right">{row.original.created_by?.username}</div>
        ),
      },
      {
        accessorKey: "created_at",
        header: "Created Date",
        cell: ({ row }) => {
          const dateVal = new Date(row.getValue("created_at"));
          return (
            <span className="text-muted-foreground text-xs">
              {dateVal.toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          );
        },
        enableSorting: true,
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Permission permission={PERMISSIONS.ASSETS_DELETE}>
            <DeleteButton
              onDelete={() => deleteMutation.mutateAsync(row.original.id)}
              title="Delete Asset"
              description={`Are you sure you want to delete asset "${row.original.name}"? This action cannot be undone.`}
              itemLabel={`asset "${row.original.name}"`}
              size="icon"
              className="h-8 w-8 p-0"
            />
          </Permission>
        ),
      },
    ],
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

      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          console.log("Exporting dataset with current query filters:", filters)
        }
        className="h-9 gap-1.5"
      >
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">Export</span>
      </Button>
      <Permission permission={PERMISSIONS.ASSETS_CREATE}>
        <Button
          size="sm"
          className="h-9 gap-1.5"
          onClick={() => navigate("/assets/new/")}
        >
          <Plus className="h-4 w-4" />
          Add Asset
        </Button>
      </Permission>
    </div>
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Assets
          </h1>
          <p className="text-sm text-muted-foreground">
            Track physical assets, conditions, and operational allocations.
          </p>
        </div>
      </div>

      <DataTable
        manual
        totalCount={totalCount}
        pagination={pagination}
        sorting={sorting}
        data={data}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
        columns={columns}
        loading={isLoading}
        pageCount={pageCount}
        error={error ? (error as Error) : null}
        onRetry={refetch}
        emptyTitle="No assets found"
        emptyDescription="Get started by creating a new asset."
        actions={renderActions()}
        toolbar={
          <AssetsToolbar
            filters={filters}
            setFilters={setFilters}
            clearFilters={clearFilters}
          />
        }
      />
    </div>
  );
}
