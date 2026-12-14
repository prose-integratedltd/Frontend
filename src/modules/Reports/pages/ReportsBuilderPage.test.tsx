import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ReportsBuilderPage from "./ReportsBuilderPage";
import { reportsApi } from "../api";
import { clientApi } from "@/modules/Clients/api";
import { hrApi } from "@/modules/HR/api";

vi.mock("../api", () => ({
  reportsApi: {
    createTemplate: vi.fn(),
    downloadUrl: vi.fn((id: number) => `/reporting/download/${id}/`),
    generate: vi.fn(),
    getTemplate: vi.fn(),
    preview: vi.fn(),
    status: vi.fn(),
  },
}));

vi.mock("@/modules/Clients/api", () => ({
  clientApi: {
    list: vi.fn(),
  },
}));

vi.mock("@/modules/HR/api", () => ({
  hrApi: {
    listStaff: vi.fn(),
  },
}));

function renderBuilder() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/reports/builder"]}>
        <Routes>
          <Route path="/reports/builder" element={<ReportsBuilderPage />} />
          <Route path="/reports/:reportId" element={<p>Report detail route</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("ReportsBuilderPage", () => {
  beforeEach(() => {
    vi.mocked(clientApi.list).mockResolvedValue({
      count: 0,
      next: null,
      previous: null,
      results: [],
    });
    vi.mocked(hrApi.listStaff).mockResolvedValue({
      count: 0,
      next: null,
      previous: null,
      results: [],
    });
    vi.mocked(reportsApi.preview).mockResolvedValue({
      record_count: 2,
      summary: { total_invoices: 2 },
      sample_records: [],
    });
    vi.mocked(reportsApi.generate).mockResolvedValue({
      report_id: 42,
      status_url: "/reporting/status/42/",
      download_url: "/reporting/download/42/",
    });
    vi.mocked(reportsApi.status).mockResolvedValue({
      status: "completed",
      title: "Invoice Report",
      generated_at: "2026-12-13T05:00:00Z",
      generation_time: 1.25,
    });
    vi.mocked(reportsApi.getTemplate).mockReset();
    vi.mocked(reportsApi.createTemplate).mockReset();
  });

  it("previews, generates, checks completion, and exposes the report download", async () => {
    renderBuilder();

    fireEvent.change(screen.getByLabelText("Date from"), {
      target: { value: "2026-12-01" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Preview data" }));

    expect(await screen.findByText("2", { selector: "p.text-2xl" })).toBeTruthy();
    await waitFor(() => expect(reportsApi.preview).toHaveBeenCalled());
    expect(vi.mocked(reportsApi.preview).mock.calls[0][0]).toEqual(
      expect.objectContaining({
        report_type: "invoice",
        format: "pdf",
        date_from: "2026-12-01",
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Generate report" }));

    expect(await screen.findByText("Your report is ready.")).toBeTruthy();
    expect(reportsApi.generate).toHaveBeenCalled();
    expect(vi.mocked(reportsApi.generate).mock.calls[0][0]).toEqual(
      expect.objectContaining({
        report_type: "invoice",
        format: "pdf",
        date_from: "2026-12-01",
      }),
    );
    expect(reportsApi.status).toHaveBeenCalledWith(42);
    expect(
      screen.getByRole("link", { name: "Download report" }).getAttribute("href"),
    ).toBe("/reporting/download/42/");
  });
});
