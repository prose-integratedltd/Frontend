import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Map,
  MapPin,
  Package,
  Pencil,
  RefreshCw,
  Warehouse as WarehouseIcon,
} from "lucide-react";
import { warehouseApi } from "../api/warehouse.api";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function WarehouseDetailPage() {
  const navigate = useNavigate();
  const { warehouseId } = useParams<{ warehouseId: string }>();

  const warehouse = useQuery({
    queryKey: ["warehouse", warehouseId],
    queryFn: () => warehouseApi.getWarehouse(warehouseId!),
    enabled: Boolean(warehouseId),
  });

  const stats = useQuery({
    queryKey: ["warehouse-stats", warehouseId],
    queryFn: () => warehouseApi.getStats(warehouseId!),
    enabled: Boolean(warehouseId),
    retry: false,
  });

  const locations = useQuery({
    queryKey: ["warehouse-location-count", warehouseId],
    queryFn: () =>
      warehouseApi.listResource("locations", { warehouse: Number(warehouseId) }),
    enabled: Boolean(warehouseId),
  });

  const isLoading = warehouse.isLoading || locations.isLoading;
  const retryAll = () => {
    void warehouse.refetch();
    void stats.refetch();
    void locations.refetch();
  };

  if (isLoading) {
    return (
      <div className="container mx-auto space-y-5 py-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-36 w-full" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  if (warehouse.isError || !warehouse.data) {
    return (
      <div className="container mx-auto py-12">
        <Card>
          <CardContent className="space-y-3 py-10 text-center">
            <h1 className="text-xl font-semibold">Warehouse could not be loaded</h1>
            <p className="text-sm text-muted-foreground">
              {warehouse.error instanceof Error ? warehouse.error.message : "The warehouse may have been removed."}
            </p>
            <div className="flex justify-center gap-2">
              <Button variant="outline" onClick={retryAll}>
                <RefreshCw className="mr-2 h-4 w-4" /> Try again
              </Button>
              <Button variant="ghost" onClick={() => navigate("/warehouse")}>Back to warehouses</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const item = warehouse.data;
  const metrics = [
    { label: "Storage locations", value: locations.data?.count ?? 0, icon: MapPin },
    { label: "Occupied locations", value: stats.data?.occupied_locations ?? "—", icon: Boxes },
    { label: "Units in storage", value: stats.data?.total_units.toLocaleString() ?? "—", icon: Package },
    { label: "Pending inbound", value: stats.data?.pending_inbound ?? "—", icon: WarehouseIcon },
  ];

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div>
        <Button variant="ghost" className="-ml-3 mb-2" asChild>
          <Link to="/warehouse">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to warehouses
          </Link>
        </Button>
        <Card>
          <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{item.name}</h1>
                <Badge variant={item.is_active ? "secondary" : "outline"}>
                  {item.is_active ? "Active" : "Inactive"}
                </Badge>
                {item.is_main && <Badge variant="outline">Main facility</Badge>}
              </div>
              <p className="mt-2 font-mono text-sm text-muted-foreground">{item.code}</p>
              <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                {item.address}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => navigate(`/warehouse/${item.id}/floorplan`)}>
                <Map className="mr-2 h-4 w-4" />
                Open floor plan
              </Button>
              <Permission permission={PERMISSIONS.WAREHOUSE_EDIT}>
                <Button variant="outline" onClick={() => navigate(`/warehouse/${item.id}/edit`)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit facility
                </Button>
              </Permission>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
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

      {stats.isError && (
        <p className="text-sm text-muted-foreground">
          Live operational statistics could not be loaded; facility details remain available.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Facility details</CardTitle>
            <CardDescription>Configuration for this warehouse location.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Address</p>
              <p className="mt-1 text-sm">{item.address}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Time zone</p>
              <p className="mt-1 text-sm">{item.time_zone}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Facility code</p>
              <p className="mt-1 font-mono text-sm">{item.code}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Status</p>
              <p className="mt-1 text-sm">{item.is_active ? "Active" : "Inactive"}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Facility workspaces</CardTitle>
              <CardDescription>Open an operational workspace.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {[
              ["locations", "Storage locations"],
              ["inventory", "Inventory"],
              ["inbound", "Inbound shipments"],
              ["outbound", "Outbound orders"],
            ].map(([section, title]) => (
              <Button
                key={section}
                variant="outline"
                asChild
                className="justify-between"
              >
                <Link to={`/warehouse/operations/${section}`}>
                  {title}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
