import type {
  ColumnDef,
  OnChangeFn,
  PaginationState,
  SortingState,
} from "@tanstack/react-table";
import type { ReactNode } from "react";

export interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  loading?: boolean;
  error?: Error | null;
  pageCount: number;
  totalCount?: number;
  pagination: PaginationState;
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  onPaginationChange: OnChangeFn<PaginationState>;
  toolbar?: ReactNode;
  actions?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;

  onRetry?: () => void;
}

export interface PaginatedResponse<TData> {
  count: number;
  next: string | null;
  previous: string | null;
  results: TData[];
}

export type TableFilters = Record<
  string,
  string | number | boolean | Array<string | number> | null | undefined
>;

export type TableQueryFn<TData> = (
  params: Record<string, string>
) => Promise<PaginatedResponse<TData>>;