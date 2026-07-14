import { useMemo } from "react";
import { Plus, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

import { DataTable } from "@/components/data-table/DataTable";
import { useServerTable } from "@/hooks/useServerTable";
import {
  createJobsColumns,
  type Job,
} from "@/modules/Jobs/features/jobs.columns";
import { JobsToolbar } from "../features/jobsToolbar";
import { JobAPI } from "@/api/jobs";

export default function JobsList() {
  // 1. Initialize our generic server-side table hook with default query states
  const {
    data,
    totalCount,
    pageCount,
    isLoading,
    isFetching,
    error,
    refetch,
    pagination,
    sorting,
    filters,
    setPagination,
    setSorting,
    setFilters,
    clearFilters,
  } = useServerTable<Job>({
    queryKey: ["jobs-list"],
    fetchFn: JobAPI.list,
    initialSorting: [{ id: "created_at", desc: true }],
    initialPageSize: 10,
    initialFilters: {
      status: undefined,
      priority: undefined,
      search: "",
    },
  });

  // 2. Define our actions using memoization to avoid redundant column recalculations
  const columns = useMemo(
    () =>
      createJobsColumns({
        onView: (job) => {
          console.log("Viewing job: ", job.id);
          // Insert view modal trigger or router navigation here (e.g. navigate(`/jobs/${job.id}`))
        },
        onEdit: (job) => {
          console.log("Editing job: ", job.id);
          // Insert edit sheets or slideover workflows here
        },
        onDelete: (job) => {
          console.log("Deleting job: ", job.id);
          // Insert confirm action dialog configurations here
        },
      }),
    [],
  );

  // 3. Define the Action toolbar buttons (Right Side)
  const renderActions = () => (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => refetch()}
        disabled={isLoading || isFetching}
        className="h-9 gap-1.5"
      >
        <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
        <span className="hidden sm:inline">Refresh</span>
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          console.log("Export CSV trigger using dynamic filters:", filters)
        }
        className="h-9 gap-1.5"
      >
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">Export</span>
      </Button>

      <Button
        size="sm"
        onClick={() => console.log("Open Create Job Slideout")}
        className="h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
      >
        <Plus className="h-4 w-4" />
        New Job
      </Button>
    </div>
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Page Title Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Jobs Directory
        </h1>
        <p className="text-muted-foreground text-sm">
          Monitor, coordinate, and assign operations jobs throughout the
          enterprise system.
        </p>
      </div>

      {/* Presentation Table Layer */}
      <DataTable
        data={data}
        columns={columns}
        loading={isLoading || isFetching}
        error={error}
        pageCount={pageCount}
        totalCount={totalCount}
        pagination={pagination}
        sorting={sorting}
        onPaginationChange={setPagination}
        onSortingChange={setSorting}
        onRetry={refetch}
        emptyTitle="No jobs on record"
        emptyDescription="Get started by creating a brand new operations job or adjusting your active filter constraints."
        toolbar={
          <JobsToolbar
            filters={filters}
            setFilters={setFilters}
            clearFilters={clearFilters}
          />
        }
        actions={renderActions()}
      />
    </div>
  );
}
