import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  User,
  Calendar,
  Hash,
  ArrowLeft,
  AlertCircle,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ActionModal } from "@/components/ActionModal";
import { JobAPI } from "@/api/jobs";

import type { FullJobDetail } from "../types";
import { JobPolymorphicDetails } from "../components/JobPolymorphicDetails";
import { JobDetailTabs } from "../components/JobDetailTabs";

export default function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();


  const [job, setJob] = useState<FullJobDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    async function fetchJobData() {
      try {
        setLoading(true);
        const data = await JobAPI.get(Number(jobId));
        setJob(data);
      } catch (err) {
        toast.error("Failed to recover operational job details.");
      } finally {
        setLoading(false);
      }
    }
    if (jobId) fetchJobData();
  }, [jobId]);

  const handleCommitNote = async (content: string) => {
    if (!jobId) return;
    try {
      const newNote = await JobAPI.addNote(Number(jobId), {
        content,
        is_internal: true,
      });
      setJob((prev) =>
        prev ? { ...prev, notes: [newNote, ...prev.notes] } : null,
      );
      toast.success("Operational note logged successfully.");
    } catch {
      toast.error("Could not preserve your system note.");
    }
  };

  const handleDeleteJob = async () => {
    try {
      await JobAPI.delete(Number(jobId));
      toast.success(`Job expunged from database registries.`);
      navigate("/jobs");
    } catch {
      toast.error("Internal transaction block aborted deletion.");
      throw new Error("Deletion aborted");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse flex flex-col items-center gap-2">
          <div className="h-8 w-32 bg-muted rounded"></div>
          <div className="h-4 w-48 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="p-8 text-center border rounded-lg bg-destructive/5 border-destructive/20 max-w-xl mx-auto mt-12">
        <AlertCircle className="h-10 w-10 text-destructive mx-auto mb-2" />
        <h3 className="text-lg font-semibold text-destructive">
          Entity Context Missing
        </h3>
        <p className="text-muted-foreground text-sm mb-4">
          The target aggregate job root is invaljobId.
        </p>
        <Button onClick={() => navigate("/jobs")} variant="outline" size="sm">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to List
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button
          onClick={() => navigate("/jobs")}
          variant="ghost"
          size="sm"
          className="gap-1"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Directory
        </Button>
        <div className="flex items-center gap-2">
          <Button
            onClick={() =>
              console.log("Directing to update form context", job.id)
            }
            variant="outline"
            size="sm"
          >
            Modify Parameters
          </Button>
          <Button
            onClick={() => setIsDeleteModalOpen(true)}
            variant="destructive"
            size="sm"
          >
            <Trash2 className="h-4 w-4 mr-1.5" /> Delete Entry
          </Button>
        </div>
      </div>

      <div className="border p-6 rounded-lg bg-card shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{job.job_id}</h1>
            <Badge variant="outline">{job.job_type.replace("_", " ")}</Badge>
            <Badge className="capitalize">
              {job.status.toLowerCase().replace("_", " ")}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Hash className="h-3.5 w-3.5" /> Ref:{" "}
              {job.reference_number || "None"}
            </span>
            <span className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" /> Handler:{" "}
              {job.assigned_to_username || "Unassigned"}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> Minted:{" "}
              {new Date(job.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="text-xs text-muted-foreground text-left md:text-right">
          <div>
            System Registry Key:{" "}
            <span className="font-mono text-foreground font-medium">
              {job.id}
            </span>
          </div>
          <div>
            Last Synchronized:{" "}
            <span>{new Date(job.updated_at).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <JobPolymorphicDetails job={job} />

      <JobDetailTabs job={job} onAddNote={handleCommitNote} />

      <ActionModal
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        title="Purge Job Aggregate Root?"
        description={`This action cannot be undone. This will permanently expunge ${job.job_id} from our servers.`}
        actionText="Confirm Purge"
        variant="destructive"
        onConfirm={handleDeleteJob}
      />
    </div>
  );
}
