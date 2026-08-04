import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { API } from "@/api";

export default function WarehouseEditPage() {
  const navigate = useNavigate();
  const { warehouseId } = useParams<{ warehouseId: string }>();
  const [form, setForm] = useState({ name: "", location: "", status: "active" });

  const { data: warehouse, isLoading } = useQuery({
    queryKey: ["warehouses", warehouseId],
    queryFn: async () => {
      const { data } = await API.get(`/warehouse/warehouses/${warehouseId}/`);
      return data;
    },
    enabled: Boolean(warehouseId),
  });

  useEffect(() => {
    if (warehouse) {
      setForm({
        name: warehouse.name || warehouse.warehouse_name || "",
        location: warehouse.location || warehouse.address || "",
        status: warehouse.status || "active",
      });
    }
  }, [warehouse]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await API.patch(`/warehouse/warehouses/${warehouseId}/`, form);
    navigate(`/warehouse/${warehouseId}`);
  };

  if (isLoading || !warehouse) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button variant="ghost" className="w-fit px-0" onClick={() => navigate(`/warehouse/${warehouseId}`)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to warehouse
        </Button>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Edit warehouse</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Warehouse details</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <input
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Location</label>
              <input
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <Button type="submit">Save changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
