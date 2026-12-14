import type { PaginatedResponse } from "@/api/types";

export interface StaffMember {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  department: string | null;
  operation_location: string | null;
  is_active: boolean;
  job_title: string;
  hire_date: string | null;
  date_of_birth: string | null;
  phone_number: string | null;
  role: string | null;
}

export interface StaffSummary {
  total_staff: number;
  active_staff: number;
  inactive_staff: number;
  on_leave: number;
  department_breakdown: { department: string | null; count: number }[];
  pending_leave: number;
  upcoming_birthdays: Birthday[];
}

export interface LeaveBalance {
  year: number;
  allowance_days: number;
  used_days: number;
  remaining_days: number;
  requests: LeaveRequest[];
  unavailable_dates: LeaveRequest[];
}

export interface Birthday {
  id: number;
  employee_name: string;
  department: string | null;
  date_of_birth?: string;
  next_birthday: string;
  days_until: number;
  job_title: string;
}

export interface LeaveRequest {
  id: number;
  employee: number;
  employee_name: string;
  department: string | null;
  leave_type: string;
  start_date: string;
  end_date: string;
  due_date: string;
  duration_days: number;
  status: "pending" | "approved" | "rejected" | "cancelled";
  reason: string;
  approved_by: number | null;
  created_at: string;
}

export type StaffListResponse = PaginatedResponse<StaffMember>;
