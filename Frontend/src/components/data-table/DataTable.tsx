import type { KeyboardEvent, MouseEvent } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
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

  manual = false,

  pageCount = -1,
  totalCount,

  pagination,
  sorting,
  onPaginationChange,
  onSortingChange,
  onRowClick,

  toolbar,
  actions,

  emptyTitle,
  emptyDescription,
  emptyIcon,

  onRetry,
}: DataTableProps<TData> & {
  manual?: boolean;
}) {
  const table = useReactTable({
    data,
    columns,

    state: manual
      ? {
          pagination,
          sorting,
        }
      : undefined,

    pageCount,

    manualPagination: manual,
    manualSorting: manual,

    onPaginationChange: manual ? onPaginationChange : undefined,
    onSortingChange: manual ? onSortingChange : undefined,

    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const hasData = data.length > 0;
  const showSkeleton = loading && !hasData;
  const showError = !!error;
  const showEmpty = !loading && !showError && !hasData;

  const resolvedTotal =
    totalCount ?? (manual ? 0 : table.getFilteredRowModel().rows.length);

  return (
    <div className="space-y-4">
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

      {showError ? (
        <DataTableError error={error} onRetry={onRetry} />
      ) : showSkeleton ? (
        <DataTableSkeleton
          columnCount={columns.length}
          rowCount={
            manual
              ? (pagination?.pageSize ?? 10)
              : table.getState().pagination.pageSize
          }
        />
      ) : showEmpty ? (
        <DataTableEmpty
          title={emptyTitle}
          description={emptyDescription}
          icon={emptyIcon}
        />
      ) : (
        <div className="rounded-lg border border-border bg-card">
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
                              className="-ml-3 h-8 gap-1 text-xs font-semibold text-muted-foreground hover:bg-muted"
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
                    tabIndex={onRowClick ? 0 : undefined}
                    className={cn(
                      "transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
                      onRowClick && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    )}
                    onClick={(event: MouseEvent<HTMLTableRowElement>) => {
                      if (!onRowClick) return;
                      const target = event.target;
                      if (
                        target instanceof Element &&
                        target.closest("a, button, input, select, textarea, [role='button']")
                      ) {
                        return;
                      }
                      onRowClick(row.original);
                    }}
                    onKeyDown={(event: KeyboardEvent<HTMLTableRowElement>) => {
                      if (
                        onRowClick &&
                        event.target === event.currentTarget &&
                        (event.key === "Enter" || event.key === " ")
                      ) {
                        event.preventDefault();
                        onRowClick(row.original);
                      }
                    }}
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

            {loading && hasData && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-[1px]" />
            )}
          </div>
        </div>
      )}

      {!showError && !showSkeleton && !showEmpty && (
        <DataTablePagination
          table={table}
          totalCount={resolvedTotal}
          disabled={loading}
        />
      )}
    </div>
  );
}
