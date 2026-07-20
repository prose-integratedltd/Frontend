import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ListFilter, FileText, CheckCircle2, AlertCircle, Clock, XCircle, User } from "lucide-react";
import type { OICJobTableData, JobStatus, JobType } from "./types";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface OICRecentJobsTableProps {
  data?: OICJobTableData[];
  isLoading: boolean;
  error: Error | null;
}

const getStatusBadge = (status: JobStatus) => {
  switch (status) {
    case "COMPLETED":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="h-3 w-3 mr-1 shrink-0" /> COMPLETED
        </span>
      );
    case "IN_PROGRESS":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20">
          <Clock className="h-3 w-3 mr-1 shrink-0 animate-spin" style={{ animationDuration: "3s" }} /> PROCESSING
        </span>
      );
    case "PENDING":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <AlertCircle className="h-3 w-3 mr-1 shrink-0" /> QUEUED
        </span>
      );
    case "CANCELLED":
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20">
          <XCircle className="h-3 w-3 mr-1 shrink-0" /> TERMINATED
        </span>
      );
  }
};

const formatJobType = (type: JobType): string => {
  return type.replace(/_/g, " ");
};

export const OICRecentJobsTable: React.FC<OICRecentJobsTableProps> = ({ data, isLoading, error }) => {
  if (isLoading) return <OICRecentJobsTableSkeleton />;
  if (error || !data) return <OICRecentJobsTableError message={error?.message} />;

  return (
    <Card className="w-full border bg-background/40 backdrop-blur-md shadow-xl overflow-hidden flex flex-col h-[400px]">
      <div className="p-4 border-b bg-background/60 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <ListFilter className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-bold tracking-wider uppercase text-foreground">
            Live Central Operations Event Registry
          </h2>
        </div>
        <span className="text-[10px] font-mono bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded">
          {data.length} Jobs Synchronized
        </span>
      </div>

      <CardContent className="p-0 grow overflow-y-auto custom-scrollbar">
        <div className="w-full min-w-[800px]">
          <Table>
            <TableHeader className="bg-muted/30 sticky top-0 z-10 backdrop-blur-md border-b">
              <TableRow className="hover:bg-transparent border-border/40">
                <TableHead className="w-[120px] text-xs font-bold font-sans uppercase">Job Identifier</TableHead>
                <TableHead className="w-[150px] text-xs font-bold font-sans uppercase">Workflow Classification</TableHead>
                <TableHead className="w-[130px] text-xs font-bold font-sans uppercase">Live Lifecycle Status</TableHead>
                <TableHead className="text-xs font-bold font-sans uppercase">Assigned Controller</TableHead>
                <TableHead className="w-[10px] text-xs font-bold font-sans uppercase text-center">Docs</TableHead>
                <TableHead className="w-[160px] text-xs font-bold font-sans uppercase text-right">Timestamp Registered</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence mode="popLayout">
                {data.map((job) => (
                  <TableRow
                    key={job.id}
                    component={motion.tr}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-b border-border/20 hover:bg-muted/20 transition-colors duration-150"
                  >
                    <TableCell className="font-mono font-bold text-xs text-foreground tracking-tight">
                      {job.job_id}
                    </TableCell>
                    <TableCell className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {formatJobType(job.job_type)}
                    </TableCell>
                    <TableCell>{getStatusBadge(job.status)}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2 text-xs">
                        <div className="h-5 w-5 rounded-full bg-muted/80 border flex items-center justify-center text-muted-foreground">
                          <User className="h-3 w-3" />
                        </div>
                        <span className="font-medium text-foreground">
                          {job.assigned_to ? job.assigned_to.full_name : "Unassigned Pool"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-muted/50 text-[10px] font-mono font-bold border">
                        <FileText className="h-2.5 w-2.5 mr-0.5 text-muted-foreground" />
                        {job.document_count}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-muted-foreground">
                      {new Date(job.created_at).toLocaleString("en-US", {
                        month: "short",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: false,
                      })}
                    </TableCell>
                  </TableRow>
                ))}
              </AnimatePresence>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

const OICRecentJobsTableSkeleton: React.FC = () => (
  <Card className="w-full h-[400px] border bg-background/30 flex flex-col">
    <div className="p-4 border-b flex justify-between items-center shrink-0">
      <Skeleton className="h-4 w-52" />
      <Skeleton className="h-4 w-24" />
    </div>
    <div className="p-4 space-y-3 grow overflow-hidden">
      <Skeleton className="h-8 w-full rounded" />
      {Array.from({ length: 7 }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full rounded-sm" />
      ))}
    </div>
  </Card>
);

const OICRecentJobsTableError: React.FC<{ message?: string }> = ({ message }) => (
  <Card className="w-full h-[400px] border-rose-500/20 bg-rose-500/5 flex flex-col items-center justify-center text-center p-6">
    <AlertCircle className="h-8 w-8 text-rose-500 mb-2" />
    <h4 className="text-sm font-bold uppercase tracking-wider text-rose-500">Registry Subsystem Terminated</h4>
    <p className="text-xs text-muted-foreground mt-1 max-w-sm">
      Unable to render the dynamic background data grid records mapping array. {message}
    </p>
  </Card>
);