import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import type { AxiosResponse } from "axios";
import { describe, expect, it, vi } from "vitest";
import { API } from "@/api";
import { warehouseApi } from "../api/warehouse.api";
import { WarehouseRecordDetailDialog } from "./WarehouseRecordDetailDialog";

vi.mock("@/api", () => ({
  API: {
    get: vi.fn(),
  },
}));

vi.mock("../api/warehouse.api", () => ({
  warehouseApi: {
    getResource: vi.fn(),
  },
}));

describe("WarehouseRecordDetailDialog", () => {
  it("loads and displays the selected record in a dialog", async () => {
    vi.mocked(warehouseApi.getResource).mockResolvedValue({
      id: 42,
      batch_number: "LOT-2026-42",
      expiry_date: "2027-01-15",
      is_active: true,
      client: 1,
      warehouse: 2,
      transport_company: 3,
    });
    vi.mocked(API.get).mockImplementation(async (url) => {
      const relatedRecords: Record<string, Record<string, unknown>> = {
        "/clients/1/": { id: 1, name: "Acme Logistics" },
        "/warehouses/2/": { id: 2, name: "Central Distribution" },
        "/transport-companies/3/": { id: 3, name: "Rapid Transport" },
      };
      return { data: relatedRecords[url] } as AxiosResponse;
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={client}>
        <WarehouseRecordDetailDialog
          section="batches"
          recordId={42}
          open
          onOpenChange={vi.fn()}
        />
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "LOT-2026-42" })).toBeTruthy();
    expect(screen.getByText("Expiry Date")).toBeTruthy();
    expect(await screen.findByText("Acme Logistics")).toBeTruthy();
    expect(screen.getByText("Central Distribution")).toBeTruthy();
    expect(screen.getByText("Rapid Transport")).toBeTruthy();
    expect(warehouseApi.getResource).toHaveBeenCalledWith("batches", 42);
  });
});
