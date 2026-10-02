import { useMemo } from "react";
import { RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DataTable } from "@/components/data-table/DataTable";
import { useServerTable } from "@/hooks/useServerTable";
import { createClientColumns } from "@/modules/Clients/features/client.columns";
import type { ClientListItem } from "@/modules/Clients/types";
import { ClientCreateDialog } from "@/modules/Clients/components/ClientCreateDialog";
import { clientApi } from "../api";

export default function ClientListPage() {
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
  } = useServerTable<ClientListItem>({
    queryKey: ["clients-list"],
    fetchFn: async (params) => clientApi.list(params as any),
    initialSorting: [{ id: "client_name", desc: false }],
    initialPageSize: 10,
    initialFilters: {
      search: "",
    },
  });

  const columns = useMemo(
    () =>
      createClientColumns({
        onView: (client) => navigate(`/clients/${client.id}`),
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

      <Permission permission={PERMISSIONS.CLIENTS_CREATE}>
        <ClientCreateDialog />
      </Permission>
    </div>
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Clients
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage client accounts, billing relationships, and recent activity.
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
        emptyTitle="No clients found"
        emptyDescription="Add a new client to start building your account base."
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Search clients"
              value={String(filters.search ?? "")}
              onChange={(event) => setFilters({ search: event.target.value })}
              className="h-9 w-full min-w-[220px] rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
        }
        actions={renderActions()}
      />
    </div>
  );
}
