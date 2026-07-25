import { memo } from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { DashboardResponse } from "../../types/dashboardContract";

export const RecentJobsTable = memo(({ data }: { data: DashboardResponse }) => {
  return (
    <div className="border border-border/60">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow className="border-b border-border/60 hover:bg-transparent">
            <TableHead className="h-7 text-[10px] uppercase font-bold">
              Job ID
            </TableHead>
            <TableHead className="h-7 text-[10px]  uppercase font-bold">
              Client
            </TableHead>
            <TableHead className="h-7 text-[10px]  uppercase font-bold">
              Type
            </TableHead>
            <TableHead className="h-7 text-[10px] uppercase font-bold">
              Status
            </TableHead>
            <TableHead className="h-7 text-[10px] uppercase font-bold text-right">
              ETA
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="text-xs">
          {data.tables.recent_jobs.map((job) => (
            <TableRow
              key={job.job_id}
              className="border-b border-border/40 hover:bg-muted/20"
            >
              <TableCell className="py-1.5 font-bold text-primary">
                {job.job_id}
              </TableCell>
              <TableCell className="py-1.5">{job.client_name}</TableCell>
              <TableCell className="py-1.5 text-muted-foreground">
                {job.job_type}
              </TableCell>
              <TableCell className="py-1.5">
                <Badge
                  variant="outline"
                  className="rounded-lg text-[10px] py-0 uppercase"
                >
                  {job.status}
                </Badge>
              </TableCell>
              <TableCell className="py-1.5 text-right">
                {job.eta ?? "N/A"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
});

RecentJobsTable.displayName = "RecentJobsTable";
