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
  const [searchTerm, setSearchTerm] = useState(
    (filters.search as string) || "",
  );
  const fromDate = filters.created_after as string | undefined;
  const toDate = filters.created_before as string | undefined;

  useEffect(() => {
    setSearchTerm((filters.search as string) || "");
  }, [filters.search]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm !== (filters.search || "")) {
        setFilters({ search: searchTerm || undefined });
      }
    }, 350);

    return () => clearTimeout(handler);
  }, [searchTerm, setFilters, filters.search]);

  const hasActiveFilters = Object.entries(filters).some(
    ([_, value]) => value !== undefined && value !== null && value !== "",
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search Bar - Maps to Django backend's search_fields */}
      <div className="relative w-full max-w-xs sm:w-72">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search IDs, references, items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 h-9"
        />
      </div>

      {/* Status Filter */}
      <Select
        value={(filters.status as string) || "ALL"}
        onValueChange={(value) =>
          setFilters({ status: value === "ALL" ? undefined : value })
        }
      >
        <SelectTrigger className="w-[160px] h-9">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Statuses</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="in_progress">In Progress</SelectItem>
          <SelectItem value="on_hold">On Hold</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>

      {/* Job Type Filter (Replaces Priority dropdown) */}
      <Select
        value={(filters.job_type as string) || ""}
        onValueChange={(value) =>
          setFilters({ job_type: value === "ALL" ? undefined : value })
        }
      >
        <SelectTrigger className="w-[180px] h-9">
          <SelectValue placeholder="Operation Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Types</SelectItem>
          <SelectItem value="sea">Sea Clearing</SelectItem>
          <SelectItem value="air">Air Clearing</SelectItem>
          <SelectItem value="transport">Transport</SelectItem>
          <SelectItem value="packing">Packing / Moving</SelectItem>
          <SelectItem value="car_hire">Car Hire</SelectItem>
          <SelectItem value="letter_delivery">Letter Delivery</SelectItem>
          <SelectItem value="others">Others</SelectItem>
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
