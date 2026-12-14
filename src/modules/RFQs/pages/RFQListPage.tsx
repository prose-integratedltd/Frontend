import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Download, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DataTable } from "@/components/data-table/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { useServerTable } from "@/hooks/useServerTable";
import { rfqApi } from "@/modules/RFQs/api/rfqs.api";
import { RFQToolbar } from "@/modules/RFQs/features/rfqToolbar";
import type { RFQ } from "@/modules/RFQs/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { DeleteButton } from "@/components/DeleteButton";
import { RFQDetailsDrawer } from "../components/rfq-details-drawer/RFQDetailsDrawer";

export default function RFQListPage() {
  const navigate = useNavigate();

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
  } = useServerTable<RFQ>({
    queryKey: ["rfqs-list"],
    fetchFn: rfqApi.list,
    initialSorting: [{ id: "created_at", desc: true }],
    initialPageSize: 10,
  });
  const queryClient = useQueryClient();

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const openDrawer = (rfqId: string) => {
    setSelectedId(rfqId);
  };

  const closeDrawer = () => {
    setSelectedId(null);
  };

  const deleteMutation = useMutation({
    mutationFn: (rfqId: string) => rfqApi.delete(rfqId),
    onSuccess: () => {
      toast.success("Task deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["rfqs-list"] });
    },
    onError: () => {
      toast.error("Failed to delete RFQ.", {
        description: "Please try again later.",
      });
    },
  });

  const columns = useMemo<ColumnDef<RFQ>[]>(
    () => [
      {
        accessorKey: "rfq_id",
        header: "RFQ ID",
        cell: ({ row }) => (
          <button
            type="button"
            className="font-medium text-left text-foreground hover:text-primary"
            onClick={() =>
              navigate(`/rfqs/${encodeURIComponent(row.original.rfq_id)}`)
            }
          >
            {row.getValue("rfq_id")}
          </button>
        ),
      },
      {
        accessorKey: "client_name",
        header: "Client",
        cell: ({ row }) => row.getValue("client_name") ?? "—",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => row.getValue("status"),
      },
      {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => row.getValue("priority"),
      },
      {
        accessorKey: "deadline",
        header: "Deadline",
        cell: ({ row }) =>
          new Date(row.getValue("deadline")).toLocaleDateString(),
      },
      {
        accessorKey: "quoted_amount",
        header: "Quoted",
        cell: ({ row }) => {
          const amount = Number(row.getValue("quoted_amount"));
          return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: row.original.currency ?? "NGN",
          }).format(amount);
        },
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <>
            <Permission permission={PERMISSIONS.RFQS_DELETE}>
              <DeleteButton
                onDelete={() =>
                  deleteMutation.mutateAsync(row.original.rfq_id)
                }
                title="Delete RFQ"
                description={`Are you sure you want to delete the RFQ "${row.original.title}"? This action cannot be undone.`}
                itemLabel={`RFQ "${row.original.title}"`}
                size="icon"
                className="h-8 w-8 p-0"
              />
            </Permission>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openDrawer(row.original.rfq_id)}
            >
              <Eye className="h-4 w-4" />
            </Button>
          </>
        ),
      },
    ],
    [deleteMutation, navigate],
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
      <Permission permission={PERMISSIONS.RFQS_CREATE}>
        <Button size="sm" onClick={() => navigate("/rfqs/new")}>
          <Plus className="mr-2 h-4 w-4" />
          New RFQ
        </Button>
      </Permission>
    </div>
  );
  return (
    <>
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              RFQs
            </h1>
            <p className="text-sm text-muted-foreground">
              Review quote requests and conversion opportunities.
            </p>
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
          emptyTitle="No RFQs found"
          emptyDescription="Create a new RFQ or refresh the list."
          toolbar={
            <RFQToolbar
              filters={filters}
              setFilters={setFilters}
              clearFilters={clearFilters}
            />
          }
          actions={renderActions()}
        />
        {selectedId && (
          <RFQDetailsDrawer
            rfqId={selectedId}
            open
            onOpenChange={(open) => {
              if (!open) closeDrawer();
            }}
          />
        )}
      </div>
    </>
  );
}
