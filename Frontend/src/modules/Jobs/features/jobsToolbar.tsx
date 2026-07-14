import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TableFilters } from "@/components/data-table/types";
import { DateRangeFilter } from "@/components/data-table/DateRangeFilter";

interface JobsToolbarProps {
  filters: TableFilters;
  setFilters: (filters: Partial<TableFilters>) => void;
  clearFilters: () => void;
}

export function JobsToolbar({
  filters,
  setFilters,
  clearFilters,
}: JobsToolbarProps) {
  // Local state for search debouncing
  const [searchTerm, setSearchTerm] = useState(
    (filters.search as string) || "",
  );
  const fromDate = filters.created_after as string | undefined;
  const toDate = filters.created_before as string | undefined;

  // Sync search input if external state changes or gets cleared
  useEffect(() => {
    setSearchTerm((filters.search as string) || "");
  }, [filters.search]);

  // Simple native debounce for typing input
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm !== (filters.search || "")) {
        setFilters({ search: searchTerm || undefined });
      }
    }, 350);

    return () => clearTimeout(handler);
  }, [searchTerm, setFilters, filters.search]);

  // Determine if any active filters are applied
  const hasActiveFilters = Object.entries(filters).some(
    ([_, value]) => value !== undefined && value !== null && value !== "",
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* 1. Search Bar */}
      <div className="relative w-full max-w-xs sm:w-72">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search jobs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 h-9"
        />
      </div>

      {/* 2. Status Filter */}
      <Select
        value={(filters.status as string) || "ALL"}
        onValueChange={(value) =>
          setFilters({ status: value === "ALL" ? undefined : value })
        }
      >
        <SelectTrigger className="w-[150px] h-9">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Statuses</SelectItem>
          <SelectItem value="PENDING">Pending</SelectItem>
          <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
          <SelectItem value="COMPLETED">Completed</SelectItem>
          <SelectItem value="CANCELLED">Cancelled</SelectItem>
        </SelectContent>
      </Select>

      {/* 3. Priority Filter */}
      <Select
        value={(filters.priority as string) || "ALL"}
        onValueChange={(value) =>
          setFilters({ priority: value === "ALL" ? undefined : value })
        }
      >
        <SelectTrigger className="w-[150px] h-9">
          <SelectValue placeholder="Priority" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Priorities</SelectItem>
          <SelectItem value="LOW">Low</SelectItem>
          <SelectItem value="MEDIUM">Medium</SelectItem>
          <SelectItem value="HIGH">High</SelectItem>
          <SelectItem value="URGENT">Urgent</SelectItem>
        </SelectContent>
      </Select>

      <DateRangeFilter
        fromDate={fromDate}
        toDate={toDate}
        onChange={(range) => {
          setFilters({
            created_after: range?.from || undefined,
            created_before: range?.to || undefined,
          });
        }}
      />

      {/* 4. Reset Filters Action Button */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          onClick={() => {
            setSearchTerm("");
            clearFilters();
          }}
          className="h-9 px-3 gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          Reset
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
