import { useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Minus, Plus, RotateCcw, SquareDashed } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FloorPlanZone, WarehouseFloorPlan } from "../types";

type ZoneGeometry = Pick<
  FloorPlanZone,
  "svg_x" | "svg_y" | "svg_width" | "svg_height"
>;

interface WarehouseFloorPlanProps {
  plan: WarehouseFloorPlan;
  selectedZoneId: number | null;
  highlightedZoneId: number | null;
  onSelectZone: (zone: FloorPlanZone) => void;
  designMode?: boolean;
  onZoneGeometryChange?: (zoneId: number, geometry: ZoneGeometry) => void;
  onCreateZone?: (geometry: ZoneGeometry) => void;
}

type PointerOperation =
  | { mode: "draw"; startX: number; startY: number }
  | {
      mode: "move" | "resize";
      zoneId: number;
      startX: number;
      startY: number;
      origin: ZoneGeometry;
    };

const zoneFills: Record<string, string> = {
  blue: "#dbeafe",
  green: "#dcfce7",
  red: "#fee2e2",
  amber: "#fef3c7",
  purple: "#ede9fe",
  pink: "#fce7f3",
  gray: "#e5e7eb",
};

const statusStrokes: Record<string, string> = {
  green: "#16a34a",
  amber: "#d97706",
  red: "#dc2626",
};

export function WarehouseFloorPlan({
  plan,
  selectedZoneId,
  highlightedZoneId,
  onSelectZone,
  designMode = false,
  onZoneGeometryChange,
  onCreateZone,
}: WarehouseFloorPlanProps) {
  const [zoom, setZoom] = useState(1);
  const [drawingMode, setDrawingMode] = useState(false);
  const [drawingRect, setDrawingRect] = useState<ZoneGeometry | null>(null);
  const [pointerOperation, setPointerOperation] =
    useState<PointerOperation | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const sceneRef = useRef<SVGGElement>(null);
  const zones = useMemo(
    () => plan.zones.filter((zone) => zone.is_active),
    [plan.zones],
  );
  const centerX = plan.canvas_width / 2;
  const centerY = plan.canvas_height / 2;

  function getScenePoint(
    event: Pick<ReactPointerEvent<SVGElement>, "clientX" | "clientY">,
  ) {
    const matrix = sceneRef.current?.getScreenCTM();
    const svg = svgRef.current;
    if (!matrix || !svg) return null;

    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(matrix.inverse());
  }

  function startDrawing(event: ReactPointerEvent<SVGSVGElement>) {
    if (!designMode || !drawingMode || event.button !== 0) return;
    const point = getScenePoint(event);
    if (!point) return;

    event.preventDefault();
    setPointerOperation({ mode: "draw", startX: point.x, startY: point.y });
    setDrawingRect({
      svg_x: point.x,
      svg_y: point.y,
      svg_width: 0,
      svg_height: 0,
    });
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function startZoneOperation(
    event: ReactPointerEvent<SVGGElement | SVGRectElement>,
    zone: FloorPlanZone,
    mode: "move" | "resize",
  ) {
    if (!designMode || drawingMode || event.button !== 0) return;
    const point = getScenePoint(event);
    if (!point) return;

    event.preventDefault();
    event.stopPropagation();
    onSelectZone(zone);
    setPointerOperation({
      mode,
      zoneId: zone.id,
      startX: point.x,
      startY: point.y,
      origin: {
        svg_x: zone.svg_x,
        svg_y: zone.svg_y,
        svg_width: zone.svg_width,
        svg_height: zone.svg_height,
      },
    });
    svgRef.current?.setPointerCapture(event.pointerId);
  }

  function movePointer(event: ReactPointerEvent<SVGSVGElement>) {
    if (!pointerOperation) return;
    const point = getScenePoint(event);
    if (!point) return;

    const deltaX = point.x - pointerOperation.startX;
    const deltaY = point.y - pointerOperation.startY;
    if (pointerOperation.mode === "draw") {
      const startX = Math.max(0, Math.min(plan.canvas_width, pointerOperation.startX));
      const startY = Math.max(0, Math.min(plan.canvas_height, pointerOperation.startY));
      const endX = Math.max(0, Math.min(plan.canvas_width, point.x));
      const endY = Math.max(0, Math.min(plan.canvas_height, point.y));
      setDrawingRect({
        svg_x: Math.min(startX, endX),
        svg_y: Math.min(startY, endY),
        svg_width: Math.abs(endX - startX),
        svg_height: Math.abs(endY - startY),
      });
      return;
    }

    if (pointerOperation.mode === "move") {
      onZoneGeometryChange?.(pointerOperation.zoneId, {
        ...pointerOperation.origin,
        svg_x: Math.max(
          0,
          Math.min(
            plan.canvas_width - pointerOperation.origin.svg_width,
            pointerOperation.origin.svg_x + deltaX,
          ),
        ),
        svg_y: Math.max(
          0,
          Math.min(
            plan.canvas_height - pointerOperation.origin.svg_height,
            pointerOperation.origin.svg_y + deltaY,
          ),
        ),
      });
      return;
    }

    onZoneGeometryChange?.(pointerOperation.zoneId, {
      ...pointerOperation.origin,
      svg_width: Math.max(
        32,
        Math.min(
          plan.canvas_width - pointerOperation.origin.svg_x,
          pointerOperation.origin.svg_width + deltaX,
        ),
      ),
      svg_height: Math.max(
        32,
        Math.min(
          plan.canvas_height - pointerOperation.origin.svg_y,
          pointerOperation.origin.svg_height + deltaY,
        ),
      ),
    });
  }

  function finishPointer(
    event: ReactPointerEvent<SVGSVGElement>,
    cancelled = false,
  ) {
    if (
      cancelled &&
      pointerOperation &&
      pointerOperation.mode !== "draw"
    ) {
      onZoneGeometryChange?.(pointerOperation.zoneId, pointerOperation.origin);
    }
    if (pointerOperation?.mode === "draw" && drawingRect) {
      if (
        !cancelled &&
        drawingRect.svg_width >= 32 &&
        drawingRect.svg_height >= 32
      ) {
        onCreateZone?.(drawingRect);
        setDrawingMode(false);
      }
      setDrawingRect(null);
    }
    if (svgRef.current?.hasPointerCapture(event.pointerId)) {
      svgRef.current.releasePointerCapture(event.pointerId);
    }
    setPointerOperation(null);
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-muted/20">
      <div className="flex items-center justify-between border-b bg-background px-4 py-3">
        <div>
          <p className="font-medium">{plan.name}</p>
          <p className="text-xs text-muted-foreground">
            Floor {plan.floor_number} · {zones.length} active zones
          </p>
        </div>
        <div className="flex items-center gap-1">
          {designMode && (
            <Button
              variant={drawingMode ? "default" : "outline"}
              size="sm"
              onClick={() => setDrawingMode((value) => !value)}
            >
              <SquareDashed className="mr-2 h-4 w-4" />
              {drawingMode ? "Cancel drawing" : "Draw zone"}
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            aria-label="Zoom out"
            onClick={() => setZoom((value) => Math.max(0.75, value - 0.25))}
            disabled={zoom <= 0.75}
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="w-12 text-center text-xs tabular-nums text-muted-foreground">
            {Math.round(zoom * 100)}%
          </span>
          <Button
            variant="outline"
            size="icon"
            aria-label="Zoom in"
            onClick={() => setZoom((value) => Math.min(2, value + 0.25))}
            disabled={zoom >= 2}
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Reset zoom"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="max-h-[70vh] overflow-auto p-3 sm:p-5">
        <svg
          ref={svgRef}
          className={`mx-auto h-auto min-w-[640px] rounded-lg bg-background shadow-sm ${
            drawingMode ? "cursor-crosshair" : ""
          }`}
          viewBox={`0 0 ${plan.canvas_width} ${plan.canvas_height}`}
          role="img"
          aria-label={`${plan.name} warehouse floor plan`}
          onPointerDown={startDrawing}
          onPointerMove={movePointer}
          onPointerUp={finishPointer}
          onPointerCancel={(event) => finishPointer(event, true)}
          style={drawingMode ? { touchAction: "none" } : undefined}
        >
          <defs>
            <pattern
              id="floor-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.055"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect
            width={plan.canvas_width}
            height={plan.canvas_height}
            fill="url(#floor-grid)"
          />
          <g
            ref={sceneRef}
            transform={`translate(${centerX} ${centerY}) scale(${zoom}) translate(${-centerX} ${-centerY})`}
          >
            {zones.map((zone) => {
              const isSelected = zone.id === selectedZoneId;
              const isHighlighted = zone.id === highlightedZoneId;
              const fill = zoneFills[zone.zone_type?.colour ?? "green"];
              const stroke = statusStrokes[zone.status_colour] ?? "#64748b";

              return (
                <g
                  key={zone.id}
                  className={`outline-none ${
                    designMode && !drawingMode ? "cursor-move" : "cursor-pointer"
                  }`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${zone.name}, ${zone.occupancy_percent}% occupied${zone.active_alerts.length ? `, ${zone.active_alerts.length} alerts` : ""}`}
                  aria-pressed={isSelected}
                  onPointerDown={(event) =>
                    startZoneOperation(event, zone, "move")
                  }
                  onClick={() => onSelectZone(zone)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelectZone(zone);
                    }
                  }}
                >
                  <rect
                    x={zone.svg_x}
                    y={zone.svg_y}
                    width={zone.svg_width}
                    height={zone.svg_height}
                    rx={zone.svg_rx}
                    fill={fill}
                    fillOpacity={isSelected || isHighlighted ? 1 : 0.72}
                    stroke={isSelected || isHighlighted ? "#2563eb" : stroke}
                    strokeWidth={isSelected || isHighlighted ? 5 : 2}
                    className="transition-colors"
                  />
                  <text
                    x={zone.svg_x + zone.svg_width / 2}
                    y={zone.svg_y + zone.svg_height / 2 - 7}
                    textAnchor="middle"
                    className="pointer-events-none fill-foreground text-[20px] font-semibold"
                  >
                    {zone.code}
                  </text>
                  {zone.svg_height >= 58 && (
                    <text
                      x={zone.svg_x + zone.svg_width / 2}
                      y={zone.svg_y + zone.svg_height / 2 + 17}
                      textAnchor="middle"
                      className="pointer-events-none fill-muted-foreground text-[14px]"
                    >
                      {zone.occupancy_percent}% occupied
                    </text>
                  )}
                  {zone.active_alerts.length > 0 && (
                    <circle
                      cx={zone.svg_x + zone.svg_width - 8}
                      cy={zone.svg_y + 8}
                      r="9"
                      fill="#dc2626"
                    />
                  )}
                  {designMode && isSelected && (
                    <rect
                      x={zone.svg_x + zone.svg_width - 8}
                      y={zone.svg_y + zone.svg_height - 8}
                      width="16"
                      height="16"
                      rx="3"
                      fill="white"
                      stroke="#2563eb"
                      strokeWidth="2"
                      className="cursor-nwse-resize"
                      aria-label={`Resize ${zone.name}`}
                      onPointerDown={(event) =>
                        startZoneOperation(event, zone, "resize")
                      }
                    />
                  )}
                </g>
              );
            })}
            {drawingRect && (
              <rect
                x={drawingRect.svg_x}
                y={drawingRect.svg_y}
                width={drawingRect.svg_width}
                height={drawingRect.svg_height}
                rx="6"
                fill="#3b82f6"
                fillOpacity="0.15"
                stroke="#2563eb"
                strokeDasharray="8 5"
                strokeWidth="3"
                pointerEvents="none"
              />
            )}
          </g>
        </svg>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 border-t bg-background px-4 py-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
          Normal occupancy
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          Near capacity
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
          High occupancy
        </span>
        <span className="ml-auto">
          {designMode
            ? drawingMode
              ? "Drag on the canvas to draw a zone"
              : "Drag zones to move; use the blue corner to resize"
            : "Select a zone to view its details"}
        </span>
      </div>
    </div>
  );
}
