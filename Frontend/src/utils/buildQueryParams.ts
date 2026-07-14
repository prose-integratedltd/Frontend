import type { TableFilters } from "@/components/data-table/types";
import type { PaginationState, SortingState } from "@tanstack/react-table";

interface BuildQueryParamsOptions {
  pagination?: PaginationState;
  sorting?: SortingState;
  filters?: TableFilters;
}

export function buildQueryParams({
  pagination,
  sorting,
  filters,
}: BuildQueryParamsOptions): Record<string, string> {
  const params: Record<string, string> = {};

  if (pagination) {
    const pageNum = pagination.pageIndex + 1;
    params["page"] = pageNum.toString();
    params["page_size"] = pagination.pageSize.toString();
  }

  if (sorting && sorting.length > 0) {
    const orderingString = sorting
      .map((sort) => (sort.desc ? `-${sort.id}` : sort.id))
      .join(",");
    if (orderingString) {
      params["ordering"] = orderingString;
    }
  }
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value == null || value == undefined || value === "") {
        return;
      }

      if (Array.isArray(value)) {
        if (value.length > 0) {
          params[key] = value.join(",");
        }
        return;
      }
      params[key] = value.toString();
    });
  }
  return params
}
