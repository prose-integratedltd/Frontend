import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, MapPin } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

import { DynamicForm } from "@/components/forms/DynamicForm";

import { type Item, type ItemCreatedPayLoad } from "@/api/types";
import {
  deliveryLocationApi,
  type DeliveryLocationCreatePayload,
} from "@/api/deliveryLocation.api";
import { useDirtyRegistry } from "../dirty-registry";
import { itemApi } from "@/api/item.api";
import { itemConfig } from "@/modules/Jobs/forms/configs/item.config";
import { locationConfig } from "@/modules/Jobs/forms/configs/location.config";

interface Props {
  jobId: number | string;
}

export function ItemsTab({ jobId }: Props) {
  const { setTabDirty } = useDirtyRegistry();
  const queryClient = useQueryClient();

  const [pendingItems, setPendingItems] = useState<ItemCreatedPayLoad[]>([]);
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [locationItemId, setLocationItemId] = useState<number | null>(null);

  const { data: existingItems, isLoading } = useQuery({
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
    onError: () => toast.error("Failed to save items", { description: "Please try again." }),
  });

  const deleteMutation = useMutation({
    mutationFn: (itemId: number) => itemApi.delete(jobId, itemId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "items"] }),
  });

  const addLocationMutation = useMutation({
    mutationFn: (payload: DeliveryLocationCreatePayload) =>
      deliveryLocationApi.create(jobId, payload),
    onSuccess: () => {
      toast.success("Location added.");
      setLocationItemId(null);
      queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "locations"] });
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

  const handleCancelPending = () => setPendingItems([]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Items</h3>

        <Dialog open={addItemOpen} onOpenChange={setAddItemOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline">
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
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Description</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Unit</TableHead>
              <TableHead>Weight (KG)</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {existingItems?.map((item: Item) => (
              <TableRow key={item.id}>
                <TableCell>{item.description}</TableCell>
                <TableCell>{item.qty}</TableCell>
                <TableCell>{item.unit ?? "—"}</TableCell>
                <TableCell>{item.weight_kg ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Add delivery location"
                      onClick={() => setLocationItemId(item.id)}
                    >
                      <MapPin className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(item.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}

            {pendingItems.map((item, i) => (
              <TableRow key={`pending-${i}`} className="bg-primary/5">
                <TableCell>{item.description}</TableCell>
                <TableCell>{item.qty}</TableCell>
                <TableCell>{item.unit ?? "—"}</TableCell>
                <TableCell>{item.weight_kg ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex justify-end">
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Save items before adding a location"
                      disabled
                    >
                      <MapPin className="h-4 w-4 text-muted-foreground/40" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setPendingItems((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}

            {!isLoading && !existingItems?.length && !pendingItems.length && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                  No items yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      {pendingItems.length > 0 && (
        <div className="sticky bottom-0 flex gap-2 border-t bg-background p-4 -mx-4 px-4">
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
          <Button variant="outline" onClick={handleCancelPending} disabled={saveMutation.isPending}>
            Cancel
          </Button>
        </div>
      )}

      <Dialog open={locationItemId !== null} onOpenChange={(open) => !open && setLocationItemId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Delivery Location</DialogTitle>
          </DialogHeader>
          <DynamicForm config={locationConfig} onSubmit={handleAddLocation} />
        </DialogContent>
      </Dialog>
    </div>
  );
}