import { memo } from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  DashboardResponse,
  JobStatus,
} from "../../types/dashboardContract";
import { formatShortDate, humanize } from "../../utils/format";

const STATUS_DOT: Record<JobStatus, string> = {
  DRAFT: "bg-slate-400",
  PENDING: "bg-amber-500",
  IN_PROGRESS: "bg-blue-500",
  DISPATCHED: "bg-violet-500",
  COMPLETED: "bg-emerald-500",
  CANCELLED: "bg-red-400",
  OTHER: "bg-slate-400",
};

export const RecentJobsTable = memo(({ data }: { data: DashboardResponse }) => {
  const jobs = data.tables.recent_jobs ?? [];

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="h-9 text-xs font-medium">Job ID</TableHead>
          <TableHead className="h-9 text-xs font-medium">Client</TableHead>
          <TableHead className="h-9 text-xs font-medium">Type</TableHead>
          <TableHead className="h-9 text-xs font-medium">Status</TableHead>
          <TableHead className="h-9 text-right text-xs font-medium">
            ETA
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="text-sm">
        {jobs.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={5}
              className="py-8 text-center text-sm text-muted-foreground"
            >
              No jobs match the current filters.
            </TableCell>
          </TableRow>
        ) : (
          jobs.map((job) => (
            <TableRow key={job.job_id} className="hover:bg-muted/40">
              <TableCell className="py-2 font-medium tabular-nums text-primary">
                {job.job_id}
              </TableCell>
              <TableCell className="max-w-[14rem] truncate py-2">
                {job.client_name}
              </TableCell>
              <TableCell className="py-2 text-muted-foreground">
                {humanize(job.job_type)}
              </TableCell>
              <TableCell className="py-2">
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${STATUS_DOT[job.status] ?? STATUS_DOT.OTHER}`}
                  />
                  {humanize(job.status)}
                </span>
              </TableCell>
              <TableCell className="py-2 text-right tabular-nums">
                {formatShortDate(job.eta, "Not set")}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
});

RecentJobsTable.displayName = "RecentJobsTable";
