import { API } from "@/api";
import type {
  Ticket,
  TicketQueryParams,
  PaginatedResponse,
  TicketStatisticsResponse,
  TimeRangeOption,
  TicketComment,
  TicketActivity,
} from "../types";

export const ticketApi = {
  /**
   * Fetch paginated list of tickets with optional sorting and filtering parameters
   */
  list: async (
    params?: TicketQueryParams,
  ): Promise<PaginatedResponse<Ticket>> => {
    const { data } = await API.get<PaginatedResponse<Ticket>>("/tickets/", {
      params,
    });
    return data;
  },

  /**
   * Fetch a single ticket by its ID
   */
  getById: async (id: number): Promise<Ticket> => {
    const { data } = await API.get<Ticket>(`/tickets/${id}/`);
    return data;
  },

  /**
   * Create a new ticket
   */
  create: async (payload: Partial<Ticket>): Promise<Ticket> => {
    const { data } = await API.post<Ticket>("/tickets/", payload);
    return data;
  },

  /**
   * Update an existing ticket by ID
   */
  update: async (id: number, payload: Partial<Ticket>): Promise<Ticket> => {
    const { data } = await API.patch<Ticket>(`/tickets/${id}/`, payload);
    return data;
  },

  listComments: async (
    ticketId: number,
    page: number,
  ): Promise<PaginatedResponse<TicketComment>> => {
    const { data } = await API.get<PaginatedResponse<TicketComment>>(
      "/ticket-comments/",
      { params: { ticket: ticketId, ordering: "created_at", page } },
    );
    return data;
  },

  addComment: async (payload: {
    ticket: number;
    comment: string;
    is_internal: boolean;
  }): Promise<TicketComment> => {
    const { data } = await API.post<TicketComment>("/ticket-comments/", payload);
    return data;
  },

  listActivities: async (ticketId: number): Promise<PaginatedResponse<TicketActivity>> => {
    const { data } = await API.get<PaginatedResponse<TicketActivity>>(
      "/ticket-activities/",
      { params: { ticket: ticketId, ordering: "-timestamp" } },
    );
    return data;
  },

  assign: async (ticketId: number, assigned_to: number | null): Promise<Ticket> => {
    const { data } = await API.patch<Ticket>(`/tickets/${ticketId}/`, {
      assigned_to,
    });
    return data;
  },

  /**
   * Delete a ticket by ID
   */
  delete: async (id: number): Promise<void> => {
    await API.delete(`/tickets/${id}/`);
  },

  getTicketSummary: async (
    timeRange: TimeRangeOption = "30d",
  ): Promise<TicketStatisticsResponse> => {
    const { data } = await API.get<TicketStatisticsResponse>(
      "/tickets/summary/",
      {
        params: { time_range: timeRange },
      },
    );
    return data;
  },
};
