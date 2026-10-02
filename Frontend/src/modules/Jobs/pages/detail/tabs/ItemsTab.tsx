import { useEffect, useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { useDirtyRegistry } from "../../../../../hooks/dirty-registry";

import { DataTable } from "@/components/data-table/DataTable";
import { DynamicForm } from "@/components/forms/DynamicForm";

import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { itemConfig } from "@/modules/Jobs/forms/configs/item.config";
import { locationConfig } from "@/modules/Jobs/forms/configs/location.config";
import { DeleteButton } from "@/components/DeleteButton";
import type {
  DeliveryLocationCreatePayload,
  Item,
  ItemCreatedPayLoad,
} from "@/modules/Jobs/types";
import { deliveryLocationApi, itemApi } from "@/modules/Jobs/api";

interface Props {
  jobId: number | string;
}

type ItemRow = {
  id: number | string;
  description: string;
  qty: number;
  unit?: string | null;
  weight_kg?: number | null;
  pending: boolean;
};

export function ItemsTab({ jobId }: Props) {
  const { setTabDirty } = useDirtyRegistry();
  const queryClient = useQueryClient();

  const [addItemOpen, setAddItemOpen] = useState(false);
  const [locationItemId, setLocationItemId] = useState<number | null>(null);
  const [pendingItems, setPendingItems] = useState<ItemCreatedPayLoad[]>([]);

  const { data: existingItems = [], isLoading } = useQuery({
    queryKey: ["jobs", jobId, "items"],
    queryFn: () => itemApi.list(jobId),
  });

  useEffect(() => {
    setTabDirty("items", pendingItems.length > 0);
  }, [pendingItems, setTabDirty]);

  const saveMutation = useMutation({
    mutationFn: () => itemApi.bulkCreate(jobId, pendingItems),
    onSuccess: () => {
      toast.success("Items saved.");
      setPendingItems([]);
      queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "items"] });
    },
    onError: () =>
      toast.error("Failed to save items", {
        description: "Please try again.",
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (itemId: number) => itemApi.delete(jobId, itemId),
    onSuccess: () => {
      toast.success("Item deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "items"] });
    },
    onError: () => {
      toast.error("Failed to delete item");
    },
  });

  const addLocationMutation = useMutation({
    mutationFn: (payload: DeliveryLocationCreatePayload) =>
      deliveryLocationApi.create(jobId, payload),
    onSuccess: () => {
      toast.success("Location added.");
      setLocationItemId(null);
      queryClient.invalidateQueries({
        queryKey: ["jobs", jobId, "locations"],
      });
    },
    onError: () => toast.error("Failed to add location"),
  });

  const handleAddItem = (data: unknown) => {
    setPendingItems((prev) => [...prev, data as ItemCreatedPayLoad]);
    setAddItemOpen(false);
  };

  const handleAddLocation = (data: unknown) => {
    if (locationItemId === null) return;
    addLocationMutation.mutate({
      ...(data as DeliveryLocationCreatePayload),
      item: locationItemId,
    });
  };

  const rows = useMemo<ItemRow[]>(() => {
    const existing = existingItems.map((item: Item) => ({
      id: item.id,
      description: item.description,
      qty: item.qty,
      unit: item.unit,
      weight_kg: item.weight_kg,
      pending: false,
    }));

    const pending = pendingItems.map((item, index) => ({
      id: `pending-${index}`,
      description: item.description,
      qty: item.qty,
      unit: item.unit,
      weight_kg: item.weight_kg,
      pending: true,
    }));

    return [...existing, ...pending];
  }, [existingItems, pendingItems]);

  const columns = useMemo<ColumnDef<ItemRow>[]>(
    () => [
      {
        accessorKey: "description",
        header: "Description",
      },
      {
        accessorKey: "qty",
        header: "Qty",
      },
      {
        accessorKey: "unit",
        header: "Unit",
        cell: ({ row }) => row.original.unit ?? "—",
      },
      {
        accessorKey: "weight_kg",
        header: "Weight (KG)",
        cell: ({ row }) => row.original.weight_kg ?? "—",
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => {
          const isPending = row.original.pending;

          return (
            <div className="flex justify-end gap-1">
              <Permission permission={PERMISSIONS.JOB_LOCATION_CREATE}>
                <Button
                  size="icon"
                  variant="ghost"
                  title={
                    isPending
                      ? "Save items before adding a location"
                      : "Add delivery location"
                  }
                  disabled={isPending}
                  onClick={() => setLocationItemId(Number(row.original.id))}
                >
                  <MapPin
                    className={`h-4 w-4 ${
                      isPending ? "text-muted-foreground/40" : ""
                    }`}
                  />
                </Button>
              </Permission>

              {row.original.pending ? (
                <Permission permission={PERMISSIONS.JOB_ITEM_CREATE}>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      const index = Number(
                        String(row.original.id).replace("pending-", ""),
                      );
                      setPendingItems((prev) =>
                        prev.filter((_, i) => i !== index),
                      );
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </Permission>
              ) : (
                <Permission permission={PERMISSIONS.JOB_ITEM_DELETE}>
                  <DeleteButton
                    onDelete={() =>
                      deleteMutation.mutateAsync(Number(row.original.id))
                    }
                    itemLabel={`"${row.original.description}`}
                  />
                </Permission>
              )}
            </div>
          );
        },
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <DataTable
        data={rows}
        columns={columns}
        loading={isLoading}
        emptyTitle="No items yet"
        emptyDescription="Add an item to get started."
        actions={
          <Permission permission={PERMISSIONS.JOB_ITEM_CREATE}>
            <Dialog open={addItemOpen} onOpenChange={setAddItemOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Item
                </Button>
              </DialogTrigger>

              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Item</DialogTitle>
                </DialogHeader>

                <DynamicForm config={itemConfig} onSubmit={handleAddItem} />
              </DialogContent>
            </Dialog>
          </Permission>
        }
      />

      {pendingItems.length > 0 && (
        <Permission permission={PERMISSIONS.JOB_ITEM_CREATE}>
          <div className="sticky bottom-0 -mx-4 flex gap-2 border-t bg-background p-4">
            <Button
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>

            <Button
              variant="outline"
              onClick={() => setPendingItems([])}
              disabled={saveMutation.isPending}
            >
              Cancel
            </Button>
          </div>
        </Permission>
      )}

      {/* Add Location Modal */}
      <Permission permission={PERMISSIONS.JOB_LOCATION_CREATE}>
        <Dialog
          open={locationItemId !== null}
          onOpenChange={(open) => !open && setLocationItemId(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Delivery Location</DialogTitle>
            </DialogHeader>
            <DynamicForm config={locationConfig} onSubmit={handleAddLocation} />
          </DialogContent>
        </Dialog>
      </Permission>
    </div>
  );
}
