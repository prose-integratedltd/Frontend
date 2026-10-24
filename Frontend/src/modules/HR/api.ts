import { API } from "@/api";
import type { PaginatedResponse } from "@/api/types";
import type {
  Birthday,
  LeaveBalance,
  LeaveRequest,
  StaffMember,
  StaffSummary,
} from "./types";

export const hrApi = {
  listStaff: async (params: Record<string, string>) => {
    const { data } = await API.get<PaginatedResponse<StaffMember>>("/staff/", { params });
    return data;
  },
  staffSummary: async () => {
    const { data } = await API.get<StaffSummary>("/staff/summary/");
    return data;
  },
  birthdays: async () => {
    const { data } = await API.get<Birthday[]>("/staff/birthdays/");
    return data;
  },
  leaveSchedule: async (params: Record<string, string>) => {
    const { data } = await API.get<PaginatedResponse<LeaveRequest>>(
      "/leave-requests/",
      { params },
    );
    return data;
  },
  leaveBalance: async () => {
    const { data } = await API.get<LeaveBalance>("/leave-requests/balance/");
    return data;
  },
  requestLeave: async (payload: {
    employee: number;
    leave_type: string;
    start_date: string;
    end_date: string;
    reason: string;
  }) => {
    const { data } = await API.post<LeaveRequest>("/leave-requests/", payload);
    return data;
  },
  cancelLeave: async (id: number) => {
    const { data } = await API.post<LeaveRequest>(`/leave-requests/${id}/cancel/`);
    return data;
  },
  pendingLeave: async () => {
    const { data } = await API.get<PaginatedResponse<LeaveRequest>>(
      "/leave-requests/pending/",
      { params: { page_size: 200, ordering: "start_date" } },
    );
    return data;
  },
  approveLeave: async (id: number) => {
    const { data } = await API.post<LeaveRequest>(`/leave-requests/${id}/approve/`);
    return data;
  },
  rejectLeave: async (id: number) => {
    const { data } = await API.post<LeaveRequest>(`/leave-requests/${id}/reject/`);
    return data;
  },
  staff: async (id: number) => {
    const { data } = await API.get<StaffMember>(`/staff/${id}/`);
    return data;
  },
};
