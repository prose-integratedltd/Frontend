import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";

export default function WarehouseDetailPage() {
  const navigate = useNavigate();
  const { warehouseId } = useParams<{ warehouseId: string }>();

  const { data: warehouse, isLoading } = useQuery({
    queryKey: ["warehouses", warehouseId],
    queryFn: async () => {
      const { data } = await API.get(`/warehouse/warehouses/${warehouseId}/`);
      return data;
    },
    enabled: Boolean(warehouseId),
  });

  if (isLoading || !warehouse) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/warehouse")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to warehouses
          </Button>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {warehouse.name || warehouse.warehouse_name || "Warehouse"}
          </h1>
          <p className="text-sm text-muted-foreground">Warehouse detail view.</p>
        </div>
        <Permission permission={PERMISSIONS.WAREHOUSE_EDIT}>
          <Button variant="outline" onClick={() => navigate(`/warehouse/${warehouseId}/edit`)}>
            Edit warehouse
          </Button>
        </Permission>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Warehouse details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Location</p>
            <p className="text-sm">{warehouse.location || warehouse.address || "—"}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <p className="text-sm">{warehouse.status || "—"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
