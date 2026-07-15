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
import { useNavigate } from "react-router-dom";

export default function JobsList() {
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
      job_type: undefined, // Aligned with modified toolbar filters
      search: "",
    },
  });

  const navigate = useNavigate();

  const columns = useMemo(
    () =>
      createJobsColumns({
        onView: (job) => {
          navigate(`/jobs/${job.id}`);
        },
        onEdit: (job) => {
          console.log(job);
        },
        onDelete: (job) => {
          console.log(job);
        },
      }),
    [navigate],
  );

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
          console.log("Exporting dataset with current query filters:", filters)
        }
        className="h-9 gap-1.5"
      >
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">Export</span>
      </Button>

      <Button
        size="sm"
        onClick={() => console.log("Launch creation pipeline panel")}
        className="h-9 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
      >
        <Plus className="h-4 w-4" />
        New Job
      </Button>
    </div>
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Operations Jobs Directory
        </h1>
        <p className="text-muted-foreground text-sm">
          Monitor, coordinate, and audit micro-architectural logistics workflows
          throughout the system.
        </p>
      </div>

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
        emptyTitle="No operational tasks found"
        emptyDescription="Get started by scheduling a polymorphic logistics route or adjusting your filters."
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
