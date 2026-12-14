import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Map,
  MapPin,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { warehouseApi } from "../api/warehouse.api";
import { WarehouseFloorPlan } from "../components/WarehouseFloorPlan";
import type {
  FloorPlanDesignPayload,
  FloorPlanZone,
  WarehouseFloorPlan as WarehouseFloorPlanData,
} from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { PERMISSIONS } from "@/constants/permissions";
import { usePermissions } from "@/hooks/usePermissions";

function messageFrom(error: unknown): string {
  return error instanceof Error ? error.message : "The request could not be completed.";
}

function isNotFound(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("response" in error)) return false;
  const response = error.response;
  return (
    !!response &&
    typeof response === "object" &&
    "status" in response &&
    response.status === 404
  );
}

function copyPlan(plan: WarehouseFloorPlanData): WarehouseFloorPlanData {
  return {
    ...plan,
    zones: plan.zones.map((zone) => ({
      ...zone,
      zone_type: zone.zone_type ? { ...zone.zone_type } : null,
      active_alerts: zone.active_alerts.map((alert) => ({ ...alert })),
    })),
  };
}

function newFloorPlan(warehouseId: string): WarehouseFloorPlanData {
  return {
    id: 0,
    warehouse: Number(warehouseId),
    warehouse_name: "New warehouse floor plan",
    warehouse_code: "",
    name: "Ground floor",
    floor_number: 1,
    canvas_width: 1200,
    canvas_height: 800,
    scale_factor: "0.1",
    zones: [],
  };
}

function makePayload(plan: WarehouseFloorPlanData): FloorPlanDesignPayload {
  return {
    name: plan.name,
    floor_number: plan.floor_number,
    canvas_width: plan.canvas_width,
    canvas_height: plan.canvas_height,
    scale_factor: plan.scale_factor,
    zones: plan.zones
      .filter((zone) => zone.is_active)
      .map((zone, index) => {
        const values = {
          name: zone.name.trim(),
          code: zone.code.trim(),
          zone_type: zone.zone_type?.id ?? null,
          location: zone.location ?? null,
          svg_x: Math.round(zone.svg_x),
          svg_y: Math.round(zone.svg_y),
          svg_width: Math.round(zone.svg_width),
          svg_height: Math.round(zone.svg_height),
          svg_rx: zone.svg_rx,
          temperature_min: zone.temperature_min,
          temperature_max: zone.temperature_max,
          max_capacity_units: zone.max_capacity_units,
          notes: zone.notes,
          is_active: true,
          sort_order: index,
        };
        return zone.id > 0 ? { ...values, id: zone.id } : values;
      }),
  };
}

function errorDescription(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Please review the floor plan and try again.";
}

export default function WarehouseFloorPlanPage() {
  const { warehouseId } = useParams<{ warehouseId: string }>();
  const queryClient = useQueryClient();
  const { hasPermission } = usePermissions();
  const canDesign = hasPermission(PERMISSIONS.WAREHOUSE_EDIT);
  const [search, setSearch] = useState("");
  const [activeZoneId, setActiveZoneId] = useState<number | null>(null);
  const [draftPlan, setDraftPlan] = useState<WarehouseFloorPlanData | null>(null);
  const [isDesigning, setIsDesigning] = useState(false);
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);

  const {
    data: plan,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["warehouse-floor-plan", warehouseId],
    queryFn: () => warehouseApi.getFloorPlan(warehouseId!),
    enabled: Boolean(warehouseId),
    retry: false,
  });

  const { data: stats } = useQuery({
    queryKey: ["warehouse-stats", warehouseId],
    queryFn: () => warehouseApi.getStats(warehouseId!),
    enabled: Boolean(warehouseId),
    retry: false,
  });

  const zoneTypes = useQuery({
    queryKey: ["warehouse-zone-types"],
    queryFn: warehouseApi.listZoneTypes,
    enabled: canDesign && isDesigning,
    retry: false,
  });

  const saveDesign = useMutation({
    mutationFn: ({
      value,
      create,
    }: {
      value: WarehouseFloorPlanData;
      create: boolean;
    }) => {
      if (!warehouseId) throw new Error("A warehouse must be selected.");
      const payload = makePayload(value);
      return create
        ? warehouseApi.createFloorPlan(warehouseId, payload)
        : warehouseApi.updateFloorPlan(warehouseId, payload);
    },
    onSuccess: async (savedPlan) => {
      queryClient.setQueryData(["warehouse-floor-plan", warehouseId], savedPlan);
      await queryClient.invalidateQueries({
        queryKey: ["warehouse-floor-plan", warehouseId],
      });
      setDraftPlan(null);
      setIsDesigning(false);
      setIsCreatingPlan(false);
      setActiveZoneId(null);
      toast.success("Warehouse floor plan saved.");
    },
    onError: (saveError) => {
      toast.error("Unable to save the floor plan.", {
        description: errorDescription(saveError),
      });
    },
  });

  const designPlan = isDesigning ? draftPlan : plan;
  const missingPlan = isError && isNotFound(error) && !plan;
  const matchingZone = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term || !designPlan) return null;
    return (
      designPlan.zones.find(
        (zone) =>
          zone.is_active &&
          (zone.code.toLowerCase().includes(term) ||
            zone.name.toLowerCase().includes(term)),
      )?.id ?? null
    );
  }, [designPlan, search]);
  const selectedZoneId = isDesigning
    ? activeZoneId
    : matchingZone ?? activeZoneId;
  const selectedZone =
    designPlan?.zones.find(
      (zone) => zone.id === selectedZoneId && zone.is_active,
    ) ?? null;
  const activeZones = designPlan?.zones.filter((zone) => zone.is_active) ?? [];
  const alertCount = activeZones.reduce(
    (count, zone) => count + zone.active_alerts.length,
    0,
  );

  function startDesign() {
    if (!plan) return;
    setDraftPlan(copyPlan(plan));
    setIsCreatingPlan(false);
    setIsDesigning(true);
    setActiveZoneId(null);
  }

  function startCreatePlan() {
    if (!warehouseId || !canDesign) return;
    setDraftPlan(newFloorPlan(warehouseId));
    setIsCreatingPlan(true);
    setIsDesigning(true);
    setActiveZoneId(null);
  }

  function discardDesign() {
    setDraftPlan(null);
    setIsDesigning(false);
    setIsCreatingPlan(false);
    setActiveZoneId(null);
  }

  function updateZone(zoneId: number, patch: Partial<FloorPlanZone>) {
    setDraftPlan((current) =>
      current
        ? {
            ...current,
            zones: current.zones.map((zone) =>
              zone.id === zoneId ? { ...zone, ...patch } : zone,
            ),
          }
        : current,
    );
  }

  function createZone(geometry: Pick<
    FloorPlanZone,
    "svg_x" | "svg_y" | "svg_width" | "svg_height"
  >) {
    const zoneId = -Date.now();
    setActiveZoneId(zoneId);
    setDraftPlan((current) => {
      if (!current) return current;
      const usedCodes = new Set(
        current.zones.map((zone) => zone.code.trim().toUpperCase()),
      );
      let index = current.zones.length + 1;
      while (usedCodes.has(`ZONE-${String(index).padStart(2, "0")}`)) {
        index += 1;
      }
      const zone: FloorPlanZone = {
        id: zoneId,
        name: `New zone ${index}`,
        code: `ZONE-${String(index).padStart(2, "0")}`,
        zone_type: null,
        location: null,
        ...geometry,
        svg_rx: 6,
        temperature_min: null,
        temperature_max: null,
        max_capacity_units: null,
        occupancy_percent: 0,
        status_colour: "green",
        active_alerts: [],
        notes: "",
        is_active: true,
      };
      return { ...current, zones: [...current.zones, zone] };
    });
  }

  function saveCurrentDesign() {
    if (!draftPlan) return;
    const activeCodes = draftPlan.zones
      .filter((zone) => zone.is_active)
      .map((zone) => zone.code.trim().toLowerCase());
    const hasDuplicateCodes = new Set(activeCodes).size !== activeCodes.length;
    if (
      !draftPlan.name.trim() ||
      draftPlan.floor_number < 1 ||
      draftPlan.canvas_width < 200 ||
      draftPlan.canvas_height < 200 ||
      Number(draftPlan.scale_factor) <= 0 ||
      hasDuplicateCodes ||
      draftPlan.zones.some(
        (zone) =>
          zone.is_active &&
          (!zone.name.trim() ||
            !zone.code.trim() ||
            zone.svg_width < 32 ||
            zone.svg_height < 32 ||
            zone.svg_x + zone.svg_width > draftPlan.canvas_width ||
            zone.svg_y + zone.svg_height > draftPlan.canvas_height ||
            (zone.temperature_min !== null &&
              zone.temperature_max !== null &&
              Number(zone.temperature_min) > Number(zone.temperature_max))),
      )
    ) {
      toast.error("Complete the plan and zone details before saving.");
      return;
    }
    saveDesign.mutate({ value: draftPlan, create: isCreatingPlan });
  }

  return (
    <div className="container mx-auto space-y-6 py-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Button variant="ghost" className="-ml-3 mb-2" asChild>
            <Link to={`/warehouse/${warehouseId}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to warehouse
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Warehouse floor plan</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {designPlan?.warehouse_name ?? "Interactive storage map"}{" "}
            {designPlan?.warehouse_code ? `· ${designPlan.warehouse_code}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find a zone or aisle"
              className="pl-9"
              aria-label="Search floor plan zones"
              disabled={isDesigning}
            />
          </div>
          {!isDesigning && (
            <Button
              variant="outline"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          )}
          {canDesign && !isDesigning && plan && (
            <Button onClick={startDesign}>
              <Pencil className="mr-2 h-4 w-4" />
              Design floor plan
            </Button>
          )}
          {canDesign && isDesigning && draftPlan && (
            <>
              <Button
                onClick={saveCurrentDesign}
                disabled={saveDesign.isPending}
              >
                <Save className="mr-2 h-4 w-4" />
                {saveDesign.isPending ? "Saving…" : "Save design"}
              </Button>
              <Button variant="outline" onClick={discardDesign} disabled={saveDesign.isPending}>
                <X className="mr-2 h-4 w-4" />
                Discard
              </Button>
            </>
          )}
        </div>
      </div>

      {stats && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Location utilization", value: `${stats.utilization_pct}%`, icon: MapPin },
            { label: "Occupied locations", value: stats.occupied_locations, icon: Map },
            { label: "Units in storage", value: stats.total_units.toLocaleString(), icon: Package },
            { label: "Open zone alerts", value: alertCount, icon: RefreshCw },
          ].map(({ label, value, icon: Icon }) => (
            <Card key={label}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="mt-1 text-2xl font-semibold">{value}</p>
                </div>
                <Icon className="h-5 w-5 text-muted-foreground" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {isLoading ? (
        <Skeleton className="h-[520px] w-full rounded-xl" />
      ) : isError && !missingPlan && !isDesigning ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Map className="h-10 w-10 text-muted-foreground" />
            <div>
              <h2 className="font-semibold">Floor plan unavailable</h2>
              <p className="mt-1 max-w-lg text-sm text-muted-foreground">
                {messageFrom(error)} Check that this warehouse has an active floor plan.
              </p>
            </div>
            <Button variant="outline" onClick={() => void refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : !designPlan ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Map className="h-10 w-10 text-muted-foreground" />
            <div>
              <h2 className="font-semibold">No floor plan configured</h2>
              <p className="mt-1 max-w-lg text-sm text-muted-foreground">
                Create a floor plan to map storage zones, then draw and arrange them on the canvas.
              </p>
            </div>
            {canDesign && (
              <Button onClick={startCreatePlan}>
                <Plus className="mr-2 h-4 w-4" />
                Create floor plan
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {isDesigning && draftPlan && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Plan dimensions</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <label className="grid gap-1.5 text-sm font-medium">
                  Plan name
                  <Input
                    value={draftPlan.name}
                    onChange={(event) =>
                      setDraftPlan({ ...draftPlan, name: event.target.value })
                    }
                    aria-label="Floor plan name"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Floor number
                  <Input
                    type="number"
                    min={1}
                    value={draftPlan.floor_number}
                    onChange={(event) =>
                      setDraftPlan({
                        ...draftPlan,
                        floor_number: Number(event.target.value),
                      })
                    }
                    aria-label="Floor number"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Canvas width
                  <Input
                    type="number"
                    min={200}
                    value={draftPlan.canvas_width}
                    onChange={(event) =>
                      setDraftPlan({
                        ...draftPlan,
                        canvas_width: Number(event.target.value),
                      })
                    }
                    aria-label="Canvas width"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Canvas height
                  <Input
                    type="number"
                    min={200}
                    value={draftPlan.canvas_height}
                    onChange={(event) =>
                      setDraftPlan({
                        ...draftPlan,
                        canvas_height: Number(event.target.value),
                      })
                    }
                    aria-label="Canvas height"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Scale (metres per unit)
                  <Input
                    type="number"
                    min={0.0001}
                    step={0.0001}
                    value={draftPlan.scale_factor}
                    onChange={(event) =>
                      setDraftPlan({
                        ...draftPlan,
                        scale_factor: event.target.value,
                      })
                    }
                    aria-label="Scale factor"
                  />
                </label>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
            <WarehouseFloorPlan
              plan={designPlan}
              selectedZoneId={selectedZoneId}
              highlightedZoneId={matchingZone}
              onSelectZone={(zone) => setActiveZoneId(zone.id)}
              designMode={isDesigning}
              onZoneGeometryChange={(zoneId, geometry) =>
                updateZone(zoneId, geometry)
              }
              onCreateZone={createZone}
            />
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MapPin className="h-4 w-4" />
                  {selectedZone ? selectedZone.name : "Zone details"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isDesigning && selectedZone ? (
                  <>
                    <label className="grid gap-1.5 text-sm font-medium">
                      Zone name
                      <Input
                        value={selectedZone.name}
                        onChange={(event) =>
                          updateZone(selectedZone.id, { name: event.target.value })
                        }
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">
                      Zone code
                      <Input
                        value={selectedZone.code}
                        onChange={(event) =>
                          updateZone(selectedZone.id, { code: event.target.value })
                        }
                      />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">
                      Zone type
                      <select
                        value={selectedZone.zone_type?.id ?? ""}
                        onChange={(event) => {
                          const type = zoneTypes.data?.find(
                            (option) => option.id === Number(event.target.value),
                          );
                          updateZone(selectedZone.id, {
                            zone_type: type
                              ? {
                                  id: type.id,
                                  name: type.name,
                                  colour: type.colour,
                                }
                              : null,
                          });
                        }}
                        className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">General storage</option>
                        {zoneTypes.data?.map((type) => (
                          <option key={type.id} value={type.id}>
                            {type.name}
                          </option>
                        ))}
                      </select>
                      {zoneTypes.isError && (
                        <span className="text-xs text-destructive">
                          Zone types could not be loaded.
                        </span>
                      )}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="grid gap-1.5 text-sm font-medium">
                        Capacity
                        <Input
                          type="number"
                          min={0}
                          value={selectedZone.max_capacity_units ?? ""}
                          onChange={(event) =>
                            updateZone(selectedZone.id, {
                              max_capacity_units:
                                event.target.value === ""
                                  ? null
                                  : Number(event.target.value),
                            })
                          }
                        />
                      </label>
                      <label className="grid gap-1.5 text-sm font-medium">
                        Corner radius
                        <Input
                          type="number"
                          min={0}
                          value={selectedZone.svg_rx}
                          onChange={(event) =>
                            updateZone(selectedZone.id, {
                              svg_rx: Number(event.target.value),
                            })
                          }
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="grid gap-1.5 text-sm font-medium">
                        Min temperature
                        <Input
                          type="number"
                          step={0.1}
                          value={selectedZone.temperature_min ?? ""}
                          onChange={(event) =>
                            updateZone(selectedZone.id, {
                              temperature_min: event.target.value || null,
                            })
                          }
                        />
                      </label>
                      <label className="grid gap-1.5 text-sm font-medium">
                        Max temperature
                        <Input
                          type="number"
                          step={0.1}
                          value={selectedZone.temperature_max ?? ""}
                          onChange={(event) =>
                            updateZone(selectedZone.id, {
                              temperature_max: event.target.value || null,
                            })
                          }
                        />
                      </label>
                    </div>
                    <label className="grid gap-1.5 text-sm font-medium">
                      Notes
                      <Textarea
                        rows={3}
                        value={selectedZone.notes}
                        onChange={(event) =>
                          updateZone(selectedZone.id, { notes: event.target.value })
                        }
                      />
                    </label>
                    <Button
                      variant="outline"
                      className="w-full text-destructive hover:text-destructive"
                      onClick={() => {
                        updateZone(selectedZone.id, { is_active: false });
                        setActiveZoneId(null);
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remove zone
                    </Button>
                  </>
                ) : selectedZone ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Zone code</span>
                      <span className="font-mono text-sm">{selectedZone.code}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Type</span>
                      <span className="text-sm">{selectedZone.zone_type?.name ?? "Storage"}</span>
                    </div>
                    <div>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-muted-foreground">Occupancy</span>
                        <span className="font-medium">{selectedZone.occupancy_percent}%</span>
                      </div>
                      <div
                        className="h-2 overflow-hidden rounded-full bg-muted"
                        role="progressbar"
                        aria-valuenow={selectedZone.occupancy_percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${selectedZone.name} occupancy`}
                      >
                        <div
                          className={`h-full rounded-full ${
                            selectedZone.status_colour === "red"
                              ? "bg-red-600"
                              : selectedZone.status_colour === "amber"
                                ? "bg-amber-500"
                                : "bg-green-600"
                          }`}
                          style={{ width: `${Math.min(selectedZone.occupancy_percent, 100)}%` }}
                        />
                      </div>
                    </div>
                    {selectedZone.max_capacity_units !== null && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Max capacity</span>
                        <span className="text-sm">
                          {selectedZone.max_capacity_units.toLocaleString()} units
                        </span>
                      </div>
                    )}
                    {selectedZone.temperature_min !== null &&
                      selectedZone.temperature_max !== null && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Temperature</span>
                          <span className="text-sm">
                            {selectedZone.temperature_min}° to {selectedZone.temperature_max}°C
                          </span>
                        </div>
                      )}
                    {selectedZone.notes && (
                      <p className="border-t pt-3 text-sm text-muted-foreground">
                        {selectedZone.notes}
                      </p>
                    )}
                    {selectedZone.active_alerts.length > 0 && (
                      <div className="space-y-2 border-t pt-3">
                        <p className="text-sm font-medium text-destructive">
                          {selectedZone.active_alerts.length} active alert
                          {selectedZone.active_alerts.length === 1 ? "" : "s"}
                        </p>
                        {selectedZone.active_alerts.map((alert) => (
                          <div
                            key={`${alert.title}-${alert.message}`}
                            className="rounded-md bg-destructive/5 p-3"
                          >
                            <p className="text-sm font-medium">{alert.title}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{alert.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm leading-6 text-muted-foreground">
                    {isDesigning
                      ? "Draw a zone on the canvas, then select it to edit its details."
                      : "Select a zone on the map to inspect its capacity, storage type, and active alerts."}
                  </p>
                )}
                {search && !matchingZone && !isDesigning && (
                  <p className="text-xs text-muted-foreground">
                    No zone matches “{search}”.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
