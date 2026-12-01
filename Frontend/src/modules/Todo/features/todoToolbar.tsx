import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TableFilters } from "@/components/data-table/types";

interface TodoToolbarProps {
  filters: TableFilters;
  setFilters: (filters: Partial<TableFilters>) => void;
  clearFilters: () => void;
}

export function TodoToolbar({
  filters,
  setFilters,
  clearFilters,
}: TodoToolbarProps) {
  const [search, setSearch] = useState(String(filters.search ?? ""));
  const fromDate = String(filters["date__gte"] ?? "");
  const toDate = String(filters["date__lte"] ?? "");
  const status =
    filters.is_completed === true || filters.is_completed === "true"
      ? "completed"
      : filters.is_completed === false || filters.is_completed === "false"
        ? "pending"
        : "all";

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (search !== String(filters.search ?? "")) {
        setFilters({ search: search || undefined });
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [filters.search, search, setFilters]);

  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.is_completed !== undefined ||
    Boolean(fromDate) ||
    Boolean(toDate);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative w-full max-w-xs sm:w-72">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          aria-label="Search tasks"
          placeholder="Search task titles"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-9 pl-9"
        />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">From</span>
        <Input
          aria-label="Filter tasks from date"
          type="date"
          value={fromDate}
          max={toDate || undefined}
          onChange={(event) =>
            setFilters({ "date__gte": event.target.value || undefined })
          }
          className="h-9 w-auto"
        />
        <span className="text-sm text-muted-foreground">To</span>
        <Input
          aria-label="Filter tasks through date"
          type="date"
          value={toDate}
          min={fromDate || undefined}
          onChange={(event) =>
            setFilters({ "date__lte": event.target.value || undefined })
          }
          className="h-9 w-auto"
        />
      </div>
      <Select
        value={status}
        onValueChange={(value) =>
          setFilters({
            is_completed:
              value === "all" ? undefined : value === "completed",
          })
        }
      >
        <SelectTrigger aria-label="Filter tasks by status" className="h-9 w-40">
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="pending">To do</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>
      {hasActiveFilters && (
        <Button
          variant="ghost"
          className="h-9 gap-1 px-3 text-sm text-muted-foreground"
          onClick={() => {
            setSearch("");
            clearFilters();
          }}
        >
          Reset filters
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
