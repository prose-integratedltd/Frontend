import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

import { type DataTableProps } from "./types";
import { DataTablePagination } from "./DataTablePagination";
import { DataTableSkeleton } from "./DataTableSkeleton";
import { DataTableEmpty } from "./DataTableEmpty";
import { DataTableError } from "./DataTableError";

export function DataTable<TData>({
  data,
  columns,
  loading = false,
  error = null,
  pageCount,
  totalCount = 0,
  pagination,
  sorting,
  onPaginationChange,
  onSortingChange,
  toolbar,
  actions,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  onRetry,
}: DataTableProps<TData>) {
  // 1. Initialize TanStack Table instance with controlled state mapping
  const table = useReactTable({
    data,
    columns,
    pageCount,
    state: {
      pagination,
      sorting,
    },
    onPaginationChange,
    onSortingChange,
    manualPagination: true,
    manualSorting: true,
    getCoreRowModel: getCoreRowModel(),
  });

  // 2. Performance optimization: determine overall table state flags
  const hasData = data.length > 0;
  const showSkeleton = loading && !hasData;
  const showError = !!error;
  const showEmpty = !loading && !showError && !hasData;

  return (
    <div className="space-y-4">
      {/* 3. Toolbar Section (Filters & Global Actions) */}
      {(toolbar || actions) && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 max-w-full overflow-x-auto scrollbar-none">
            {toolbar}
          </div>
          {actions && (
            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              {actions}
            </div>
          )}
        </div>
      )}

      {/* 4. Core Table States (Error, Loading, Empty, or Data Layout) */}
      {showError ? (
        <DataTableError error={error} onRetry={onRetry} />
      ) : showSkeleton ? (
        <DataTableSkeleton
          columnCount={columns.length}
          rowCount={pagination.pageSize}
        />
      ) : showEmpty ? (
        <DataTableEmpty
          title={emptyTitle}
          description={emptyDescription}
          icon={emptyIcon}
        />
      ) : (
        <div className="rounded-md border border-border bg-card">
          <div className="relative w-full overflow-x-auto">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      const canSort = header.column.getCanSort();
                      const isSorted = header.column.getIsSorted();

                      return (
                        <TableHead
                          key={header.id}
                          className="py-3 font-semibold"
                        >
                          {header.isPlaceholder ? null : canSort ? (
                            <Button
                              variant="ghost"
                              onClick={header.column.getToggleSortingHandler()}
                              className="-ml-3 h-8 text-xs hover:bg-muted font-semibold gap-1 text-muted-foreground"
                            >
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                              {isSorted === "desc" ? (
                                <ArrowDown className="h-3 w-3" />
                              ) : isSorted === "asc" ? (
                                <ArrowUp className="h-3 w-3" />
                              ) : (
                                <ArrowUpDown className="h-3 w-3" />
                              )}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                            </span>
                          )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className={cn(
                      "transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-3 text-sm">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Loading overlay for subsequent queries (prevents screen jumps during fetch backgrounding) */}
            {loading && hasData && (
              <div className="absolute inset-0 bg-background/50 flex items-center justify-center backdrop-blur-[1px] transition-opacity duration-150" />
            )}
          </div>
        </div>
      )}

      {/* 5. Pagination controls */}
      {!showError && !showSkeleton && !showEmpty && (
        <DataTablePagination
          table={table}
          totalCount={totalCount}
          disabled={loading}
        />
      )}
    </div>
  );
}
