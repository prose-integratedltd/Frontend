import type { PaginatedResponse } from "@/api/types";
import type {
  ColumnDef,
  OnChangeFn,
  PaginationState,
  SortingState,
} from "@tanstack/react-table";

export interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData>[];
  onRowClick?: (row: TData) => void;

  loading?: boolean;
  error?: Error | null;

  manual?: boolean;

  pageCount?: number;
  totalCount?: number;

  pagination?: PaginationState;
  sorting?: SortingState;

  onPaginationChange?: OnChangeFn<PaginationState>;
  onSortingChange?: OnChangeFn<SortingState>;

  toolbar?: React.ReactNode;
  actions?: React.ReactNode;

  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;

  onRetry?: () => void;
}


export type TableFilters = Record<
  string,
  string | number | boolean | Array<string | number> | null | undefined
>;

export type TableQueryFn<TData> = (
  params: Record<string, string>,
) => Promise<PaginatedResponse<TData>>;
