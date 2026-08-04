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

interface RFQToolbarProps {
  filters: TableFilters;
  setFilters: (filters: Partial<TableFilters>) => void;
  clearFilters: () => void;
}

export function RFQToolbar({ filters, setFilters, clearFilters }: RFQToolbarProps) {
  const [searchTerm, setSearchTerm] = useState((filters.search as string) || "");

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
      <div className="relative w-full max-w-xs sm:w-72">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search RFQ ID, client, title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 h-9"
        />
      </div>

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
          <SelectItem value="draft">Draft</SelectItem>
          <SelectItem value="submitted">Submitted</SelectItem>
          <SelectItem value="under_review">Under Review</SelectItem>
          <SelectItem value="awarded">Awarded</SelectItem>
          <SelectItem value="rejected">Rejected</SelectItem>
          <SelectItem value="withdrawn">Withdrawn</SelectItem>
        </SelectContent>
      </Select>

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
          <SelectItem value="low">Low</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="high">High</SelectItem>
          <SelectItem value="urgent">Urgent</SelectItem>
        </SelectContent>
      </Select>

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
