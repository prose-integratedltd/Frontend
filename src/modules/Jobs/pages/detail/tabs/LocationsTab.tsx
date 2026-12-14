import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Package } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  deliveryLocationApi,
  itemApi,
  pickupLocationApi,
} from "@/modules/Jobs/api";
import type { DeliveryLocation, PickupLocation } from "@/modules/Jobs/types";

interface Props {
  jobId: number | string;
}

export function LocationsTab({ jobId }: Props) {
  const [activeItemId, setActiveItemId] = useState<number | null>(null);

  const { data: locations, isLoading } = useQuery({
    queryKey: ["jobs", jobId, "locations"],
    queryFn: () => deliveryLocationApi.list(jobId),
  });

  const { data: pickupLocations, isLoading: pickupLocationsLoading } = useQuery({
    queryKey: ["jobs", jobId, "pickup-locations"],
    queryFn: () => pickupLocationApi.list(jobId),
  });

  const { data: activeItem, isLoading: itemLoading } = useQuery({
    queryKey: ["jobs", jobId, "items", activeItemId],
    queryFn: () => itemApi.get(jobId, activeItemId!),
    enabled: activeItemId !== null,
  });

  const allLocations = [
    ...(pickupLocations ?? []).map((location: PickupLocation) => ({
      ...location,
      locationType: "Pickup",
    })),
    ...(locations ?? []).map((location: DeliveryLocation) => ({
      ...location,
      locationType: "Delivery",
    })),
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Pickup & Delivery Locations</h3>

      {isLoading || pickupLocationsLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : !allLocations.length ? (
        <p className="text-center text-muted-foreground py-6">
          No pickup or delivery locations yet.
        </p>
      ) : (
        <div className="space-y-2">
          {allLocations.map((loc) => (
            <div
              key={`${loc.locationType}-${loc.id}`}
              className="flex items-start justify-between rounded-lg border p-3"
            >
              <div className="flex gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">{loc.address}</p>
                  <p className="text-sm text-muted-foreground">
                    {[loc.city, loc.state].filter(Boolean).join(", ")}
                  </p>
                  <Badge variant="outline" className="mt-1">
                    {loc.locationType}
                  </Badge>
                  {Boolean("is_primary" in loc && loc.is_primary) && (
                    <Badge className="mt-1">Primary</Badge>
                  )}
                </div>
              </div>

              {loc.item !== null && (
                <button
                  onClick={() => setActiveItemId(loc.item)}
                  className="flex items-center gap-1 text-sm text-primary hover:underline shrink-0"
                >
                  <Package className="h-4 w-4" />
                  View Item
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Sheet
        open={activeItemId !== null}
        onOpenChange={(open) => !open && setActiveItemId(null)}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Item Details</SheetTitle>
          </SheetHeader>

          {itemLoading || !activeItem ? (
            <Skeleton className="h-32 w-full mt-4" />
          ) : (
            <div className="m-4 space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Description</p>
                <p className="font-medium">{activeItem.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-muted-foreground">Quantity</p>
                  <p className="font-medium">
                    {activeItem.qty} {activeItem.unit}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Weight</p>
                  <p className="font-medium">
                    {activeItem.weight_kg ?? "—"} kg
                  </p>
                </div>
              </div>
              {activeItem.notes && (
                <div>
                  <p className="text-muted-foreground">Notes</p>
                  <p>{activeItem.notes}</p>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
