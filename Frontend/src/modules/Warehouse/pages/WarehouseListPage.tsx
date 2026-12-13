import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Boxes, MapPin, Package, Plus, RefreshCw, Warehouse as WarehouseIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { DeleteButton } from "@/components/DeleteButton";
import { PERMISSIONS } from "@/constants/permissions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { warehouseApi } from "../api/warehouse.api";

export default function WarehouseListPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const removeWarehouse = useMutation({
    mutationFn: warehouseApi.deleteWarehouse,
    onSuccess: async () => {
      toast.success("Warehouse deleted.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["warehouse-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["warehouse"] }),
        queryClient.invalidateQueries({ queryKey: ["warehouse-stats"] }),
      ]);
    },
    onError: (error) => {
      toast.error("Unable to delete this warehouse.", {
        description:
          error instanceof Error ? error.message : "The warehouse may still be in use.",
      });
    },
  });

  const dashboard = useQuery({
    queryKey: ["warehouse-dashboard"],
    queryFn: async () => {
      const [warehouses, locations, products, inventory] = await Promise.all([
        warehouseApi.listWarehouses(),
        warehouseApi.listResource("locations"),
        warehouseApi.listResource("products"),
        warehouseApi.listResource("inventory"),
      ]);
      return { warehouses, locations, products, inventory };
    },
    retry: 1,
  });

  const items = dashboard.data?.warehouses.results ?? [];
  const metrics = [
    { label: "Warehouses", value: dashboard.data?.warehouses.count, icon: WarehouseIcon },
    { label: "Storage locations", value: dashboard.data?.locations.count, icon: MapPin },
    { label: "Products", value: dashboard.data?.products.count, icon: Package },
    { label: "Inventory records", value: dashboard.data?.inventory.count, icon: Boxes },
  ];

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">OPERATIONS</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">Warehouse management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A live overview of facilities, stock, and fulfilment workflows.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void dashboard.refetch()} disabled={dashboard.isFetching}>
            <RefreshCw className={`mr-2 h-4 w-4 ${dashboard.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to="/warehouse/reports">
              <Package className="mr-2 h-4 w-4" />
              Reports
            </Link>
          </Button>
          <Permission permission={PERMISSIONS.WAREHOUSE_CREATE}>
            <Button size="sm" onClick={() => navigate("/warehouse/new")}>
              <Plus className="mr-2 h-4 w-4" />
              New warehouse
            </Button>
          </Permission>
        </div>
      </div>

      {dashboard.isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => <Skeleton key={metric.label} className="h-24 w-full" />)}
        </div>
      ) : dashboard.isError ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="font-medium">Warehouse data is unavailable.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {dashboard.error instanceof Error ? dashboard.error.message : "The request failed."}
            </p>
            <Button className="mt-4" variant="outline" onClick={() => void dashboard.refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ label, value, icon: Icon }) => (
              <Card key={label}>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">{value ?? 0}</p>
                  </div>
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
            <Card>
              <CardHeader>
                <CardTitle>Facilities</CardTitle>
                <CardDescription>
                  {items.length ? "Select a facility to see its stock and floor plan." : "Create your first warehouse to get started."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {items.length ? (
                  <div className="divide-y">
                    {items.map((warehouse) => (
                      <div
                        key={warehouse.id}
                        className="flex items-center gap-2 border-b py-2 last:border-b-0"
                      >
                        <button
                          type="button"
                          onClick={() => navigate(`/warehouse/${warehouse.id}`)}
                          className="flex min-w-0 flex-1 items-center justify-between gap-4 py-2 text-left transition-colors hover:bg-muted/40"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate font-medium">{warehouse.name}</span>
                              <Badge variant={warehouse.is_active ? "secondary" : "outline"}>
                                {warehouse.is_active ? "Active" : "Inactive"}
                              </Badge>
                              {warehouse.is_main && <Badge variant="outline">Main facility</Badge>}
                            </div>
                            <p className="mt-1 truncate text-sm text-muted-foreground">
                              {warehouse.code} · {warehouse.address}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </button>
                        <Permission permission={PERMISSIONS.WAREHOUSE_DELETE}>
                          <DeleteButton
                            onDelete={() => removeWarehouse.mutateAsync(warehouse.id)}
                            title="Delete warehouse?"
                            description={`Delete ${warehouse.name} (${warehouse.code})? This cannot be undone.`}
                            itemLabel={warehouse.name}
                            disabled={removeWarehouse.isPending}
                          />
                        </Permission>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed p-8 text-center">
                    <WarehouseIcon className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="mt-3 font-medium">No warehouses yet</p>
                    <p className="mt-1 text-sm text-muted-foreground">Set up a facility before receiving or storing stock.</p>
                    <Permission permission={PERMISSIONS.WAREHOUSE_CREATE}>
                      <Button className="mt-4" onClick={() => navigate("/warehouse/new")}>
                        <Plus className="mr-2 h-4 w-4" /> Create warehouse
                      </Button>
                    </Permission>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Warehouse workflows</CardTitle>
                <CardDescription>Jump directly into an operational workspace.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                {[
                  ["inventory", "Inventory", "Check stock and batch status"],
                  ["batches", "Batch tracking", "Trace product lots and expiry dates"],
                  ["inbound", "Inbound receiving", "Schedule and receive deliveries"],
                  ["outbound", "Outbound orders", "Track customer fulfilment"],
                  ["picking", "Picking tasks", "Coordinate order picking"],
                  ["products", "Product catalogue", "Manage SKUs and clients"],
                  ["locations", "Storage locations", "Manage bins and capacity"],
                  ["location-types", "Location types", "Configure storage classes"],
                  ["movements", "Movement history", "Review the stock audit trail"],
                ].map(([section, title, description]) => (
                  <Button key={section} variant="outline" asChild className="h-auto justify-between py-3 text-left">
                    <Link to={`/warehouse/operations/${section}`}>
                      <span>
                        <span className="block font-medium">{title}</span>
                        <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{description}</span>
                      </span>
                      <ArrowRight className="ml-3 h-4 w-4 shrink-0" />
                    </Link>
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
