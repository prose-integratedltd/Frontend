import { useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DataTable } from "@/components/data-table/DataTable";
import { ActionModal } from "@/components/ActionModal";
import { useServerTable } from "@/hooks/useServerTable";
import { JobsTableColumns } from "@/modules/Jobs/features/jobs.columns";
import { JobsToolbar } from "../features/jobsToolbar";
import { NewJobDialog } from "../forms/NewJobDialog";
import JobPopOver from "./JobPopOver";
import type { JobListItem } from "../types";
import { jobApi } from "../api";

export default function JobsList() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [open, setJobCreationFormOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<JobListItem | null>(null);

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
  } = useServerTable<JobListItem>({
    queryKey: ["jobs-list"],
    fetchFn: jobApi.list,
    initialSorting: [{ id: "created_at", desc: true }],
    initialPageSize: 10,
    initialFilters: {
      status: undefined,
      job_type: undefined,
      search: "",
    },
  });

  // Delete mutation handling
  const deleteMutation = useMutation({
    mutationFn: (jobId: number) => jobApi.delete(jobId),
    onSuccess: () => {
      toast.success("Job deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["jobs-list"] });
    },
    onError: () => {
      toast.error("Failed to delete job", {
        description: "Please try again later.",
      });
    },
  });

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;
    await deleteMutation.mutateAsync(jobToDelete.id);
    setJobToDelete(null);
  };

  const columns = useMemo(
    () =>
      JobsTableColumns({
        onView: (job) => {
          navigate(`/jobs/${encodeURIComponent(job.job_id)}`);
        },
        onEdit: (job) => {
          navigate(`/jobs/${encodeURIComponent(job.job_id)}`);
        },
        onDelete: (job) => {
          setJobToDelete(job);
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

      <Permission permission={PERMISSIONS.JOBS_CREATE}>
        <JobPopOver />
      </Permission>
    </div>
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Jobs Directory
        </h1>
        <p className="text-muted-foreground text-sm">
          Monitor, coordinate, and audit micro-architectural logistics workflows
          throughout the system.
        </p>
      </div>

      <Permission permission={PERMISSIONS.JOBS_CREATE}>
        <NewJobDialog open={open} onOpenChange={setJobCreationFormOpen} />
      </Permission>

      <DataTable
        manual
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
        emptyTitle="No Job Activity found"
        emptyDescription="Get started by Initiating a Job or adjusting your filters."
        toolbar={
          <JobsToolbar
            filters={filters}
            setFilters={setFilters}
            clearFilters={clearFilters}
          />
        }
        actions={renderActions()}
      />

      {/* Confirmation Modal for Job Deletion */}
      <ActionModal
        open={jobToDelete !== null}
        onOpenChange={(openState) => !openState && setJobToDelete(null)}
        title="Delete Job"
        description={`Are you sure you want to delete job "${jobToDelete?.job_type ?? jobToDelete?.id}"? with ID ${jobToDelete?.job_id} This action cannot be undone.`}
        actionText="Delete"
        variant="destructive"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
