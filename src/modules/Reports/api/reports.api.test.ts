import { beforeEach, describe, expect, it, vi } from "vitest";

import { API } from "@/api";
import { reportsApi } from "./reports.api";

vi.mock("@/api", () => ({
  API: {
    defaults: { baseURL: "http://localhost:8000/api/v1/" },
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("reportsApi generation transport", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("posts report filters to the reporting endpoint as multipart form data", async () => {
    vi.mocked(API.post).mockResolvedValue({
      data: {
        success: true,
        report_id: 42,
        status_url: "/reporting/status/42/",
        download_url: "/reporting/download/42/",
      },
    } as never);

    await reportsApi.generate({
      report_type: "invoice",
      format: "excel",
      date_from: "2026-12-01",
      date_to: "2026-12-13",
    });

    const [url, body, config] = vi.mocked(API.post).mock.calls[0];
    expect(url).toBe("http://localhost:8000/reporting/generate/");
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get("report_type")).toBe("invoice");
    expect((body as FormData).get("format")).toBe("excel");
    expect((body as FormData).get("date_from")).toBe("2026-12-01");
    expect(config?.headers).toEqual({ "Content-Type": "multipart/form-data" });
  });

  it("throws when the backend responds without a report ID", async () => {
    vi.mocked(API.post).mockResolvedValue({
      data: { success: false, error: "Invalid report type" },
    } as never);

    await expect(
      reportsApi.generate({ report_type: "invoice", format: "pdf" }),
    ).rejects.toThrow("Invalid report type");
  });
});
