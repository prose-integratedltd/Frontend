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

interface AssetsToolbarProps {
  filters: TableFilters;
  setFilters: (filters: Partial<TableFilters>) => void;
  clearFilters: () => void;
}

export function AssetsToolbar({
  filters,
  setFilters,
  clearFilters,
}: AssetsToolbarProps) {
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
      {/* Search Bar - Maps to search_fields: ["asset_id", "name", "supplier", "notes"] */}
      <div className="relative w-full max-w-xs sm:w-72">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search ID, name, supplier..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 h-9"
        />
      </div>

      {/* Status Filter - Maps to ASSET_STATUS_CHOICES */}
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
          <SelectItem value="AVAILABLE">Available</SelectItem>
          <SelectItem value="ASSIGNED">Assigned</SelectItem>
          <SelectItem value="IN_REPAIR">In Repair</SelectItem>
          <SelectItem value="RETIRED">Retired</SelectItem>
          <SelectItem value="LOST">Lost</SelectItem>
        </SelectContent>
      </Select>

      {/* Condition Filter - Maps to ASSET_CONDITION_CHOICES */}
      <Select
        value={(filters.condition as string) || "ALL"}
        onValueChange={(value) =>
          setFilters({ condition: value === "ALL" ? undefined : value })
        }
      >
        <SelectTrigger className="w-[160px] h-9">
          <SelectValue placeholder="Condition" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Conditions</SelectItem>
          <SelectItem value="EXCELLENT">Excellent</SelectItem>
          <SelectItem value="GOOD">Good</SelectItem>
          <SelectItem value="FAIR">Fair</SelectItem>
          <SelectItem value="POOR">Poor</SelectItem>
          <SelectItem value="NEEDS_REPAIR">Needs Repair</SelectItem>
          <SelectItem value="RETIRED">Retired</SelectItem>
        </SelectContent>
      </Select>

      {/* Category Filter - Maps to CATEGORY_CHOICES */}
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
          <SelectItem value="Computer Equipment">Computer Equipment</SelectItem>
          <SelectItem value="Furniture">Furniture</SelectItem>
          <SelectItem value="Vehicles">Vehicles</SelectItem>
          <SelectItem value="Office Supplies">Office Supplies</SelectItem>
          <SelectItem value="Tools & Equipment">Tools & Equipment</SelectItem>
          <SelectItem value="Electronics">Electronics</SelectItem>
        </SelectContent>
      </Select>

      {/* Asset Type Filter - Maps to ASSET_TYPE_CHOICES */}
      <Select
        value={(filters.asset_type as string) || "ALL"}
        onValueChange={(value) =>
          setFilters({ asset_type: value === "ALL" ? undefined : value })
        }
      >
        <SelectTrigger className="w-[170px] h-9">
          <SelectValue placeholder="Asset Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All Asset Types</SelectItem>
          <SelectItem value="MOVABLE">Movable Asset</SelectItem>
          <SelectItem value="NON_MOVABLE">Non-Movable Asset</SelectItem>
          <SelectItem value="OFFICE_ITEM">Office Item</SelectItem>
        </SelectContent>
      </Select>

      {/* Date Range Filter - Maps to created_at / purchase_date */}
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