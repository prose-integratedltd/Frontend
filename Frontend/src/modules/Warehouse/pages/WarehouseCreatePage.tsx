import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WarehouseForm, type WarehouseFormValues } from "../components/WarehouseForm";
import { warehouseApi } from "../api/warehouse.api";

export default function WarehouseCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: (values: WarehouseFormValues) => warehouseApi.createWarehouse(values),
    onSuccess: async (warehouse) => {
      toast.success("Warehouse created successfully.");
      await queryClient.invalidateQueries({ queryKey: ["warehouse-dashboard"] });
      await queryClient.invalidateQueries({ queryKey: ["warehouses-list"] });
      navigate(`/warehouse/${warehouse.id}`);
    },
    onError: (error) => {
      toast.error("Unable to create warehouse.", {
        description: error instanceof Error ? error.message : "Check the details and try again.",
      });
    },
  });

  return (
    <div className="container mx-auto space-y-6 py-6">
      <Button variant="ghost" className="-ml-3 w-fit" onClick={() => navigate("/warehouse")}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to warehouses
      </Button>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create warehouse</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add a facility before setting up locations and inventory.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Facility information</CardTitle>
          <CardDescription>Name, code, location, and operational status.</CardDescription>
        </CardHeader>
        <CardContent>
          <WarehouseForm
            submitLabel="Create warehouse"
            submitting={create.isPending}
            onSubmit={(values) => create.mutate(values)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
