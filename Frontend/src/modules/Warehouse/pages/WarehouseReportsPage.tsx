import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowLeft, BarChart3, Boxes, MapPin, Package, RefreshCw, Search, Truck } from "lucide-react";
import { warehouseApi } from "../api/warehouse.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, DataTableToolbar } from "@/components/data-table";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function WarehouseReportsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const report = useQuery({
    queryKey: ["warehouse-report"],
    queryFn: async () => {
      const { results: warehouses } = await warehouseApi.listWarehouses();
      const activeWarehouses = warehouses.filter((warehouse) => warehouse.is_active);
      const rows = await Promise.all(
        activeWarehouses.map(async (warehouse) => ({
          warehouse,
          stats: await warehouseApi.getStats(warehouse.id),
        })),
      );
      return rows;
    },
    retry: 1,
  });

  const rows = useMemo(() => report.data ?? [], [report.data]);
  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term
      ? rows.filter(
          ({ warehouse }) =>
            warehouse.name.toLowerCase().includes(term) ||
            warehouse.code.toLowerCase().includes(term),
        )
      : rows;
  }, [rows, search]);
  const totals = rows.reduce(
    (result, row) => ({
      units: result.units + row.stats.total_units,
      skus: result.skus + row.stats.total_skus,
      locations: result.locations + row.stats.total_locations,
      occupied: result.occupied + row.stats.occupied_locations,
      inbound: result.inbound + row.stats.daily_inbound,
      outbound: result.outbound + row.stats.daily_outbound,
      pendingInbound: result.pendingInbound + row.stats.pending_inbound,
      pendingOutbound: result.pendingOutbound + row.stats.pending_outbound,
    }),
    {
      units: 0,
      skus: 0,
      locations: 0,
      occupied: 0,
      inbound: 0,
      outbound: 0,
      pendingInbound: 0,
      pendingOutbound: 0,
    },
  );
  const utilization =
    totals.locations > 0
      ? Math.round((totals.occupied / totals.locations) * 100)
      : 0;
  const columns = useMemo<ColumnDef<(typeof rows)[number]>[]>(
    () => [
      {
        id: "warehouse",
        accessorFn: (row) => row.warehouse.name,
        header: "Warehouse",
        enableSorting: true,
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.warehouse.name}</p>
            <p className="font-mono text-xs text-muted-foreground">
              {row.original.warehouse.code}
            </p>
          </div>
        ),
      },
      {
        id: "total_units",
        accessorFn: (row) => row.stats.total_units,
        header: "Units",
        enableSorting: true,
        cell: ({ row }) => (
          <span className="tabular-nums">
            {row.original.stats.total_units.toLocaleString()}
          </span>
        ),
      },
      {
        id: "total_skus",
        accessorFn: (row) => row.stats.total_skus,
        header: "SKUs",
        enableSorting: true,
        cell: ({ row }) => (
          <span className="tabular-nums">{row.original.stats.total_skus}</span>
        ),
      },
      {
        id: "utilization_pct",
        accessorFn: (row) => row.stats.utilization_pct,
        header: "Utilization",
        enableSorting: true,
        cell: ({ row }) => (
          <span className="tabular-nums">
            {row.original.stats.utilization_pct}%
          </span>
        ),
      },
      {
        id: "daily_inbound",
        accessorFn: (row) => row.stats.daily_inbound,
        header: "Today in / out",
        enableSorting: true,
        cell: ({ row }) => (
          <span className="tabular-nums">
            {row.original.stats.daily_inbound} / {row.original.stats.daily_outbound}
          </span>
        ),
      },
      {
        id: "pending_inbound",
        accessorFn: (row) => row.stats.pending_inbound,
        header: "Pending in / out",
        enableSorting: true,
        cell: ({ row }) => (
          <span className="tabular-nums">
            {row.original.stats.pending_inbound} / {row.original.stats.pending_outbound}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Button variant="ghost" className="-ml-3 mb-2" asChild>
            <Link to="/warehouse">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Warehouse overview
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Warehouse reports</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Current stock, space utilization, and daily activity across active facilities.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void report.refetch()}
          disabled={report.isFetching}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${report.isFetching ? "animate-spin" : ""}`} />
          Refresh report
        </Button>
      </div>

      {report.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : report.isError ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="font-medium">Report data could not be loaded.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {report.error ? String(report.error) : "The request failed."}
            </p>
            <Button className="mt-4" variant="outline" onClick={() => void report.refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Units in storage", value: totals.units.toLocaleString(), icon: Boxes },
              { label: "Warehouse SKU counts", value: totals.skus.toLocaleString(), icon: Package },
              { label: "Location utilization", value: `${utilization}%`, icon: MapPin },
              { label: "Open inbound / outbound", value: `${totals.pendingInbound} / ${totals.pendingOutbound}`, icon: Truck },
            ].map(({ label, value, icon: Icon }) => (
              <Card key={label}>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
                  </div>
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Facility performance
              </CardTitle>
              <CardDescription>
                Activity totals are for today; pending counts reflect open workflows.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={filteredRows}
                columns={columns}
                loading={report.isFetching}
                totalCount={filteredRows.length}
                onRetry={() => void report.refetch()}
                onRowClick={(row) => navigate(`/warehouse/${row.warehouse.id}`)}
                emptyTitle={
                  rows.length ? "No matching facilities" : "No active facilities to report"
                }
                emptyDescription={
                  rows.length
                    ? "Try another warehouse name or code."
                    : "Activate or create a warehouse to see operational metrics."
                }
                toolbar={
                  <DataTableToolbar
                    left={
                      <div className="relative w-full sm:max-w-xs">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          value={search}
                          onChange={(event) => setSearch(event.target.value)}
                          placeholder="Search warehouses"
                          className="pl-9"
                          aria-label="Search warehouse reports"
                        />
                      </div>
                    }
                  />
                }
              />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
