import React, { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  setFilters,
  resetFilters,
  toggleFullscreen,
} from "../../store/dashboardSlice";
import { selectDashboardFilters } from "../../store/dashboardSelectors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Search, RotateCw, Maximize2, Download, FilterX } from "lucide-react";
import type { JobType } from "../../types/dashboardContract";

export const DashboardHeader: React.FC<{
  onRefresh: () => void;
  isFetching: boolean;
}> = ({ onRefresh, isFetching }) => {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectDashboardFilters);

  const hasActiveFilters = Boolean(
    filters.searchQuery ||
      filters.department ||
      filters.jobType ||
      filters.location,
  );

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(setFilters({ searchQuery: e.target.value }));
    },
    [dispatch],
  );

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 py-2.5 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search jobs, AWB, BL, RFQs and assets"
            placeholder="Search jobs, AWB, BL, RFQ, assets"
            className="h-9 rounded-md pl-8 text-sm"
            value={filters.searchQuery || ""}
            onChange={handleSearchChange}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={filters.department || "ALL"}
            onValueChange={(val) =>
              dispatch(
                setFilters({ department: val === "ALL" ? undefined : val }),
              )
            }
          >
            <SelectTrigger
              aria-label="Filter by department"
              className="h-9 w-44 rounded-md text-sm"
            >
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent className="text-sm">
              <SelectItem value="ALL">All departments</SelectItem>
              <SelectItem value="ADM">Administration</SelectItem>
              <SelectItem value="TRN">Transport</SelectItem>
              <SelectItem value="WRH">Warehouse</SelectItem>
              <SelectItem value="FIN">Finance</SelectItem>
              <SelectItem value="IT">Information Technology</SelectItem>
              <SelectItem value="HR">Human Resources</SelectItem>
              <SelectItem value="MKT">Marketing</SelectItem>
              <SelectItem value="MDL">Medical Logistics</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.jobType || "ALL"}
            onValueChange={(val) =>
              dispatch(
                setFilters({
                  jobType: val === "ALL" ? undefined : (val as JobType),
                }),
              )
            }
          >
            <SelectTrigger
              aria-label="Filter by job type"
              className="h-9 w-40 rounded-md text-sm"
            >
              <SelectValue placeholder="Job type" />
            </SelectTrigger>
            <SelectContent className="text-sm">
              <SelectItem value="ALL">All job types</SelectItem>
              <SelectItem value="SEA_CLEARING">Sea clearing</SelectItem>
              <SelectItem value="AIR_CLEARING">Air clearing</SelectItem>
              <SelectItem value="TRANSPORT">Transport</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="ghost"
            size="sm"
            className="h-9 gap-1.5 px-2.5 text-sm text-muted-foreground"
            onClick={() => dispatch(resetFilters())}
            disabled={!hasActiveFilters}
          >
            <FilterX className="h-3.5 w-3.5" />
            Clear filters
          </Button>

          <div className="mx-1 hidden h-5 w-px bg-border sm:block" />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-md"
                onClick={onRefresh}
                disabled={isFetching}
              >
                <RotateCw
                  className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
                />
                <span className="sr-only">Refresh data</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Refresh data
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-md"
                onClick={() => dispatch(toggleFullscreen())}
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="sr-only">Toggle fullscreen</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Toggle fullscreen
            </TooltipContent>
          </Tooltip>

          <Button size="sm" className="h-9 gap-1.5 rounded-md px-3 text-sm">
            <Download className="h-3.5 w-3.5" />
            Export data
          </Button>
        </div>
      </div>
    </header>
  );
};
