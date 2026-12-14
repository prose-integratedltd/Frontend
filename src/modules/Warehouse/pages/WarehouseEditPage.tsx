import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { WarehouseForm, type WarehouseFormValues } from "../components/WarehouseForm";
import { warehouseApi } from "../api/warehouse.api";

export default function WarehouseEditPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { warehouseId } = useParams<{ warehouseId: string }>();

  const warehouse = useQuery({
    queryKey: ["warehouse", warehouseId],
    queryFn: () => warehouseApi.getWarehouse(warehouseId!),
    enabled: Boolean(warehouseId),
  });

  const update = useMutation({
    mutationFn: (values: WarehouseFormValues) =>
      warehouseApi.updateWarehouse(warehouseId!, values),
    onSuccess: async () => {
      toast.success("Warehouse updated successfully.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["warehouse", warehouseId] }),
        queryClient.invalidateQueries({ queryKey: ["warehouse-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["warehouses-list"] }),
      ]);
      navigate(`/warehouse/${warehouseId}`);
    },
    onError: (error) => {
      toast.error("Unable to update warehouse.", {
        description: error instanceof Error ? error.message : "Check the details and try again.",
      });
    },
  });

  if (warehouse.isLoading) {
    return (
      <div className="container mx-auto space-y-4 py-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-80 w-full" />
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
            <Button asChild variant="outline"><Link to="/warehouse">Back to warehouses</Link></Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const item = warehouse.data;
  const initialValues: WarehouseFormValues = {
    name: item.name,
    code: item.code,
    address: item.address,
    time_zone: item.time_zone,
    is_main: item.is_main,
    is_active: item.is_active,
  };

  return (
    <div className="container mx-auto space-y-6 py-6">
      <Button variant="ghost" className="-ml-3 w-fit" onClick={() => navigate(`/warehouse/${warehouseId}`)}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to warehouse
      </Button>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit warehouse</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update the facility profile for {item.name}.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Facility information</CardTitle>
          <CardDescription>Changes are saved to the warehouse record.</CardDescription>
        </CardHeader>
        <CardContent>
          <WarehouseForm
            initialValues={initialValues}
            submitLabel="Save changes"
            submitting={update.isPending}
            onSubmit={(values) => update.mutate(values)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
