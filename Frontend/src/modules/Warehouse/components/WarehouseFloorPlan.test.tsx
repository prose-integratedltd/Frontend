import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { WarehouseFloorPlan } from "../types";
import { WarehouseFloorPlan as FloorPlan } from "./WarehouseFloorPlan";

const plan: WarehouseFloorPlan = {
  id: 1,
  warehouse: 4,
  warehouse_name: "Central",
  warehouse_code: "WH-01",
  name: "Ground floor",
  floor_number: 1,
  canvas_width: 800,
  canvas_height: 500,
  scale_factor: "0.1",
  zones: [
    {
      id: 10,
      name: "Picking aisle",
      code: "A-01",
      zone_type: { id: 1, name: "Ambient", colour: "green" },
      location: null,
      svg_x: 30,
      svg_y: 40,
      svg_width: 160,
      svg_height: 90,
      svg_rx: 6,
      temperature_min: null,
      temperature_max: null,
      max_capacity_units: 200,
      occupancy_percent: 65,
      status_colour: "green",
      active_alerts: [],
      notes: "",
      is_active: true,
    },
  ],
};

describe("WarehouseFloorPlan", () => {
  it("allows a zone to be selected by pointer and keyboard", () => {
    const onSelectZone = vi.fn();
    render(
      <FloorPlan
        plan={plan}
        selectedZoneId={null}
        highlightedZoneId={null}
        onSelectZone={onSelectZone}
      />,
    );

    const zone = screen.getByRole("button", {
      name: /Picking aisle, 65% occupied/i,
    });
    fireEvent.click(zone);
    fireEvent.keyDown(zone, { key: "Enter" });

    expect(onSelectZone).toHaveBeenCalledTimes(2);
    expect(onSelectZone).toHaveBeenCalledWith(plan.zones[0]);
  });

  it("draws a new zone rectangle in design mode", () => {
    const onCreateZone = vi.fn();
    render(
      <FloorPlan
        plan={plan}
        selectedZoneId={null}
        highlightedZoneId={null}
        onSelectZone={vi.fn()}
        designMode
        onCreateZone={onCreateZone}
      />,
    );

    const svg = screen.getByRole("img", {
      name: "Ground floor warehouse floor plan",
    }) as unknown as SVGSVGElement;
    const scene = svg.querySelector("g[transform]") as SVGGElement;
    Object.defineProperty(scene, "getScreenCTM", {
      value: () => ({ inverse: () => ({}) }),
    });
    Object.defineProperty(svg, "createSVGPoint", {
      value: () => {
        const point = {
          x: 0,
          y: 0,
          matrixTransform: () => ({ x: point.x, y: point.y }),
        };
        return point;
      },
    });
    Object.defineProperty(svg, "setPointerCapture", { value: vi.fn() });
    Object.defineProperty(svg, "hasPointerCapture", { value: () => true });
    Object.defineProperty(svg, "releasePointerCapture", { value: vi.fn() });

    fireEvent.click(screen.getByRole("button", { name: "Draw zone" }));
    fireEvent.pointerDown(svg, {
      pointerId: 1,
      button: 0,
      clientX: 100,
      clientY: 110,
    });
    fireEvent.pointerMove(svg, {
      pointerId: 1,
      clientX: 220,
      clientY: 240,
    });
    fireEvent.pointerUp(svg, { pointerId: 1 });

    expect(onCreateZone).toHaveBeenCalledWith({
      svg_x: 100,
      svg_y: 110,
      svg_width: 120,
      svg_height: 130,
    });
  });
});
