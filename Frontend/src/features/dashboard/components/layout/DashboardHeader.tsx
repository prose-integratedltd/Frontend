import React, { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setFilters, resetFilters, toggleFullscreen } from '../../store/dashboardSlice';
import { selectDashboardFilters } from '../../store/dashboardSelectors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Search, RotateCcw, Maximize2, Download, FilterX } from 'lucide-react';
import type { JobType } from '../../types/dashboardContract';

export const DashboardHeader: React.FC<{ onRefresh: () => void; isFetching: boolean }> = ({
  onRefresh,
  isFetching,
}) => {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectDashboardFilters);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(setFilters({ searchQuery: e.target.value }));
    },
    [dispatch]
  );

  return (
    <TooltipProvider delayDuration={300}>
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 py-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Global ERP Context Search */}
          <div className="relative w-72">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search Jobs, AWB, BL, RFQ, Assets..."
              className="h-8 rounded border-border pl-8 text-xs focus-visible:ring-1 focus-visible:ring-ring rounded-lg"
              value={filters.searchQuery || ''}
              onChange={handleSearchChange}
            />
          </div>

          {/* Global Operational Filters */}
          <div className="flex items-center gap-2">
            <Select
              value={filters.department || 'ALL'}
              onValueChange={(val) =>
                dispatch(setFilters({ department: val === 'ALL' ? undefined : val }))
              }
            >
              <SelectTrigger className="h-8 w-40 rounded-lg text-xs">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent className="rounded-none text-xs">
                <SelectItem value="ALL">All Departments</SelectItem>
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
              value={filters.jobType || 'ALL'}
              onValueChange={(val) =>
                dispatch(
                  setFilters({ jobType: val === 'ALL' ? undefined : (val as JobType) })
                )
              }
            >
              <SelectTrigger className="h-8 w-40 rounded-lg text-xs">
                <SelectValue placeholder="Job Type" />
              </SelectTrigger>
              <SelectContent className="rounded-none text-xs">
                <SelectItem value="ALL">All Job Types</SelectItem>
                <SelectItem value="SEA_CLEARING">Sea Clearing</SelectItem>
                <SelectItem value="AIR_CLEARING">Air Clearing</SelectItem>
                <SelectItem value="TRANSPORT">Transport</SelectItem>
              </SelectContent>
            </Select>

            {/* Action Toolbar */}
            <div className="mx-1 h-4 w-px bg-border" />

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg border-border"
                  onClick={() => dispatch(resetFilters())}
                >
                  <FilterX className="h-3.5 w-3.5" />
                  <span className="sr-only">Reset Filters</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-lg text-xs">
                Reset Filters
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg border-border"
                  onClick={onRefresh}
                  disabled={isFetching}
                >
                  <RotateCcw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                  <span className="sr-only">Refresh Data</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-lg text-xs">
                Refresh Data
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg border-border"
                  onClick={() => dispatch(toggleFullscreen())}
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="sr-only">Toggle Fullscreen</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-lg text-xs">
                Toggle Fullscreen
              </TooltipContent>
            </Tooltip>

            <Button variant="default" size="sm" className="h-8 rounded-lg px-3 text-xs">
              <Download className="mr-1.5 h-3.5 w-3.5" /> Export Data
            </Button>
          </div>
        </div>
      </header>
    </TooltipProvider>
  );
};