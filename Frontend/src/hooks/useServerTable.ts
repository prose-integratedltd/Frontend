// src/hooks/useServerTable.ts
import { useState, useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import type {
  TableFilters,
  TableQueryFn,
} from "@/components/data-table/types";
import { buildQueryParams } from "../utils/buildQueryParams";
import type { PaginatedResponse } from "@/api/types";

interface UseServerTableProps<TData> {
  queryKey: string[];

  /**
   * Clean API fetch function supplied by your API Service Layer (e.g., JobAPI.list)
   */
  fetchFn: TableQueryFn<TData>;

  initialFilters?: TableFilters;
  initialSorting?: SortingState;
  initialPageSize?: number;
}

export function useServerTable<TData>({
  queryKey,
  fetchFn,
  initialFilters = {},
  initialSorting = [],
  initialPageSize = 10,
}: UseServerTableProps<TData>) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });

  const [sorting, setSorting] = useState<SortingState>(initialSorting);
  const [filters, setFilters] = useState<TableFilters>(initialFilters);

  const combinedQueryKey = useMemo(
    () => [...queryKey, { pagination, sorting, filters }],
    [queryKey, pagination, sorting, filters],
  );

  // Core API Fetch handles params conversion and invokes the passed API callback
  const fetchTableData = async (): Promise<PaginatedResponse<TData>> => {
    const queryParams = buildQueryParams({ pagination, sorting, filters });
    return await fetchFn(queryParams);
  };

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: combinedQueryKey,
    queryFn: fetchTableData,
    placeholderData: keepPreviousData,
    staleTime: 5000,
  });

  const totalCount = data?.count ?? 0;

  const pageCount = useMemo(() => {
    return Math.ceil(totalCount / pagination.pageSize);
  }, [totalCount, pagination.pageSize]);

  const updateFilters = (newFilters: Partial<TableFilters>) => {
    setFilters((prev) => {
      const merged = { ...prev, ...newFilters };
      return Object.fromEntries(
        Object.entries(merged).filter(
          ([_, value]) => value !== null && value !== undefined && value !== "",
        ),
      );
    });
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  return {
    data: data?.results ?? [],
    totalCount,
    pageCount,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    pagination,
    sorting,
    filters,
    setPagination,
    setSorting,
    setFilters: updateFilters,
    clearFilters,
  };
}
