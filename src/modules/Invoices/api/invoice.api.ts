import { API } from "@/api";
import type { PaginatedResponse } from "@/api/types";

import type {
  Invoice,
  InvoiceApi,
  InvoiceLineItem,
  InvoiceLineItemApi,
  InvoiceCOD,
  InvoiceCODApi,
  InvoiceCODParty,
  InvoiceCODPartyApi,
  CreateInvoicePayload,
  UpdateInvoicePayload,
  SaveCODPayload,
  JobDocument,
  InvoiceListParams,
  InvoiceListItem,
  InvoiceSummaryResponse,
  InvoiceApprovalWorkflow,
  InvoiceApprover,
} from "../types";

import {
  normalizeInvoice,
  normalizeInvoiceLineItem,
  normalizeInvoiceCOD,
  normalizeInvoiceCODParty,
} from "../types";

export const invoiceApi = {
  /* =========================================================
   * INVOICES
   * ========================================================= */

  /**
   * Fetch paginated invoices.
   *
   * API:
   * GET /invoices/
   */
  list: async (
    params?: InvoiceListParams,
  ): Promise<PaginatedResponse<InvoiceListItem>> => {
    const response = await API.get<PaginatedResponse<InvoiceListItem>>(
      "/invoices/",
      {
        params,
      },
    );

    return response.data;
  },

  /**
   * Fetch invoice summary metrics for the dashboard.
   *
   * API:
   * GET /invoices/summary/
   */
  summary: async (
    params: Record<string, unknown> = {},
  ): Promise<InvoiceSummaryResponse> => {
    const response = await API.get<InvoiceSummaryResponse>("/invoices/summary/", {
      params,
    });

    return response.data;
  },

  /**
   * Fetch a single invoice.
   *
   * API:
   * GET /invoices/:invoiceNumber/
   */
  get: async (invoiceNumber: string): Promise<Invoice> => {
    const response = await API.get<InvoiceApi>(`/invoices/${invoiceNumber}/`);

    return normalizeInvoice(response.data);
  },

  /**
   * Create a new draft invoice.
   *
   * API:
   * POST /invoices/
   */
  create: async (payload: CreateInvoicePayload): Promise<Invoice> => {
    const response = await API.post<InvoiceApi>("/invoices/", payload);

    return normalizeInvoice(response.data);
  },

  /**
   * Update an existing invoice.
   *
   * API:
   * PATCH /invoices/:invoiceNumber/
   */
  update: async (
    invoiceNumber: string,
    payload: UpdateInvoicePayload,
  ): Promise<Invoice> => {
    const response = await API.patch<InvoiceApi>(
      `/invoices/${invoiceNumber}/`,
      payload,
    );

    return normalizeInvoice(response.data);
  },

  /**
   * Delete an invoice.
   *
   * API:
   * DELETE /invoices/:invoiceNumber/
   */
  delete: async (invoiceNumber: string): Promise<void> => {
    await API.delete(`/invoices/${invoiceNumber}/`);
  },

  /**
   * Submit an invoice.
   *
   * API:
   * POST /invoices/:invoiceNumber/submit/
   */
  submit: async (invoiceNumber: string): Promise<Invoice> => {
    const response = await API.post<InvoiceApi>(
      `/invoices/${invoiceNumber}/submit/`,
    );

    return normalizeInvoice(response.data);
  },

  downloadPdf: async (invoiceNumber: string): Promise<Blob> => {
    const response = await API.get<Blob>(
      `/invoices/${invoiceNumber}/pdf/`,
      { responseType: "blob" },
    );
    return response.data;
  },

  downloadExcel: async (invoiceNumber: string): Promise<Blob> => {
    const response = await API.get<Blob>(
      `/invoices/${invoiceNumber}/excel/`,
      { responseType: "blob" },
    );
    return response.data;
  },

  approvalQueue: async (): Promise<Invoice[]> => {
    const response = await API.get<InvoiceApi[]>("/invoices/approvals/");
    return response.data.map(normalizeInvoice);
  },

  approvers: async (): Promise<InvoiceApprover[]> => {
    const response = await API.get<InvoiceApprover[]>("/invoices/approvers/");
    return response.data;
  },

  approvalWorkflow: async (invoiceNumber: string): Promise<InvoiceApprovalWorkflow> => {
    const response = await API.get<InvoiceApprovalWorkflow>(
      `/invoices/${invoiceNumber}/approval-workflow/`,
    );
    return response.data;
  },

  startApprovalWorkflow: async (
    invoiceNumber: string,
    approvers: number[],
  ): Promise<InvoiceApprovalWorkflow> => {
    const response = await API.post<InvoiceApprovalWorkflow>(
      `/invoices/${invoiceNumber}/approval-workflow/`,
      { approvers },
    );
    return response.data;
  },

  decideApproval: async (
    invoiceNumber: string,
    decision: "approve" | "reject",
    comment: string,
  ): Promise<InvoiceApprovalWorkflow> => {
    const response = await API.post<InvoiceApprovalWorkflow>(
      `/invoices/${invoiceNumber}/approval-decision/`,
      { decision, comment },
    );
    return response.data;
  },

  reassignApproval: async (
    invoiceNumber: string,
    step: number,
    approver: number,
  ): Promise<InvoiceApprovalWorkflow> => {
    const response = await API.post<InvoiceApprovalWorkflow>(
      `/invoices/${invoiceNumber}/approval-reassign/`,
      { step, approver },
    );
    return response.data;
  },

  /**
   * Mark an invoice as paid.
   *
   * API:
   * POST /invoices/:invoiceNumber/mark-as-paid/
   */
  markAsPaid: async (invoiceNumber: string): Promise<Invoice> => {
    const response = await API.post<InvoiceApi>(
      `/invoices/${invoiceNumber}/mark-as-paid/`,
    );

    return normalizeInvoice(response.data);
  },

  /* =========================================================
   * LINE ITEMS
   * ========================================================= */

  /**
   * Fetch line items belonging to an invoice.
   *
   * API:
   * GET /invoice-line-items/?invoice=:invoiceNumber
   */
  getLineItems: async (invoiceNumber: string): Promise<InvoiceLineItem[]> => {
    const response = await API.get<PaginatedResponse<InvoiceLineItemApi>>(
      "/invoice-line-items/",
      {
        params: {
          invoice: invoiceNumber,
        },
      },
    );

    return response.data.results.map(normalizeInvoiceLineItem);
  },

  createLineItem: async (
    invoiceNumber: string,
    payload: { description: string; quantity: number; unit_price: number },
  ): Promise<InvoiceLineItem> => {
    const response = await API.post<InvoiceLineItemApi>("/invoice-line-items/", {
      invoice: invoiceNumber,
      ...payload,
    });

    return normalizeInvoiceLineItem(response.data);
  },

  /* =========================================================
   * COD
   * ========================================================= */

  /**
   * Fetch COD configuration for an invoice.
   *
   * The backend returns a paginated response because
   * InvoiceCOD is exposed through a ViewSet.
   *
   * API:
   * GET /invoice-cod/?invoice=:invoiceNumber
   */
  getCOD: async (invoiceNumber: string): Promise<InvoiceCOD | null> => {
    const response = await API.get<PaginatedResponse<InvoiceCODApi>>(
      "/invoice-cods/",
      {
        params: {
          invoice: invoiceNumber,
        },
      },
    );

    const cod = response.data.results[0];

    return cod ? normalizeInvoiceCOD(cod) : null;
  },

  /**
   * Fetch COD parties belonging to an invoice's COD.
   *
   * The backend filters InvoiceCODParty using `cod`.
   *
   * API:
   * GET /invoice-cod-parties/?cod=:invoiceNumber
   */
  getCODParties: async (invoiceNumber: string): Promise<InvoiceCODParty[]> => {
    const response = await API.get<PaginatedResponse<InvoiceCODPartyApi>>(
      "/invoice-cod-parties/",
      {
        params: {
          cod: invoiceNumber,
        },
      },
    );

    return response.data.results.map(normalizeInvoiceCODParty);
  },

  /* =========================================================
   * COD MUTATION
   * ========================================================= */

  /**
   * Save or update COD configuration and parties.
   *
   * API:
   * POST /invoices/:invoiceNumber/save-cod/
   */
  saveCOD: async (
    invoiceNumber: string,
    payload: SaveCODPayload,
  ): Promise<Invoice> => {
    const response = await API.post<InvoiceApi>(
      `/invoices/${invoiceNumber}/save-cod/`,
      payload,
    );

    return normalizeInvoice(response.data);
  },

  /* =========================================================
   * JOB DOCUMENTS
   * ========================================================= */

  /**
   * Fetch documents attached to the invoice's job.
   *
   * API:
   * GET /jobs/:jobId/documents/
   */
  getJobDocuments: async (
    jobId: string,
  ): Promise<{ documents: JobDocument[] }> => {
    const jobsResponse = await API.get<
      PaginatedResponse<{ id: number; job_id: string }>
    >(
      "/jobs/",
      { params: { search: jobId, page_size: 1 } },
    );
    const job = jobsResponse.data.results.find((item) => item.job_id === jobId);

    if (!job) {
      throw new Error("Related job not found");
    }

    const response = await API.get<PaginatedResponse<JobDocument>>(
      `/jobs/${job.id}/documents/`,
    );

    return { documents: response.data.results };
  },
};
