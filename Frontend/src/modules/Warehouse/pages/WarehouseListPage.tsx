import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";

export default function WarehouseListPage() {
  const navigate = useNavigate();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["warehouses-list"],
    queryFn: async () => {
      const { data } = await API.get("/warehouse/warehouses/");
      return Array.isArray(data) ? data : data?.results ?? [];
    },
  });

  const items = Array.isArray(data) ? data : [];

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Warehouses</h1>
          <p className="text-sm text-muted-foreground">Manage warehouse facilities and inventory locations.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Permission permission={PERMISSIONS.WAREHOUSE_CREATE}>
            <Button size="sm" onClick={() => navigate("/warehouse/new")}>
              <Plus className="mr-2 h-4 w-4" />
              New warehouse
            </Button>
          </Permission>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Unable to load warehouses right now.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((warehouse: any) => (
            <Card key={warehouse.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="font-medium">{warehouse.name || warehouse.warehouse_name || "Warehouse"}</p>
                  <p className="text-sm text-muted-foreground">
                    {warehouse.location || warehouse.address || "No details available"}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate(`/warehouse/${warehouse.id}`)}>
                  View
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
