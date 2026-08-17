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
import {
  TICKET_STATUS_MAP,
  TICKET_PRIORITY_MAP,
  TICKET_CATEGORY_MAP,
  type Status,
  type Priority,
  type Category,
} from "../types";

interface TicketToolbarProps {
  filters: TableFilters;
  setFilters: (filters: Partial<TableFilters>) => void;
  clearFilters: () => void;
}

export function TicketToolbar({
  filters,
  setFilters,
  clearFilters,
}: TicketToolbarProps) {
  const [searchTerm, setSearchTerm] = useState(
    (filters.search as string) || "",
  );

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
      {/* Search Input */}
      <div className="relative w-full max-w-xs sm:w-72">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search ticket title, details..."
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
          {(Object.keys(TICKET_STATUS_MAP) as Status[]).map((status) => (
            <SelectItem key={status} value={status}>
              {TICKET_STATUS_MAP[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Priority Filter */}
      <Select
        value={(filters.priority as string) || "ALL"}
        onValueChange={(value) =>
          setFilters({ priority: value === "ALL" ? undefined : value })
        }
      >
        <SelectTrigger className="w-[160px] h-9">
          <SelectValue placeholder="Priority" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Priorities</SelectItem>
          {(Object.keys(TICKET_PRIORITY_MAP) as Priority[]).map((priority) => (
            <SelectItem key={priority} value={priority}>
              {TICKET_PRIORITY_MAP[priority]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Category Filter */}
      <Select
        value={(filters.category as string) || "ALL"}
        onValueChange={(value) =>
          setFilters({ category: value === "ALL" ? undefined : value })
        }
      >
        <SelectTrigger className="w-[180px] h-9">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Categories</SelectItem>
          {(Object.keys(TICKET_CATEGORY_MAP) as Category[]).map((category) => (
            <SelectItem key={category} value={category}>
              {TICKET_CATEGORY_MAP[category]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Reset Filter Button */}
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
