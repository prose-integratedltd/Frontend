import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  ArrowLeft,
  BriefcaseBusiness,
  ExternalLink,
  Link2,
  Paperclip,
} from "lucide-react";
import { useBlocker, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { rfqApi } from "@/modules/RFQs/api/rfqs.api";
import type { RFQ, RFQReference } from "@/modules/RFQs/types";
import {
  createRFQFormConfig,
  transformRFQFormData,
} from "@/modules/RFQs/forms/rfqFormConfig";
import { jobApi } from "@/modules/Jobs/api";
import { DirtyProvider, useDirtyRegistry } from "@/hooks/dirty-registry";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { DeleteButton } from "@/components/DeleteButton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

const JOB_TYPE_LABELS: Record<string, string> = {
  sea: "Sea clearing",
  air: "Air clearing",
  transport: "Transport",
  packing: "Packing and moving",
  car: "Car hire",
};

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div className="break-words text-sm font-medium">{children || "—"}</div>
    </div>
  );
}

function getErrorDescription(error: unknown) {
  if (isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === "object" && data !== null) {
      const messages = Object.values(data as Record<string, unknown>)
        .flatMap((value) => (Array.isArray(value) ? value : [value]))
        .filter((value): value is string => typeof value === "string");
      if (messages.length) return messages.join(" ");
    }
  }
  return error instanceof Error ? error.message : "Please try again.";
}

export function RFQJobTab({ rfq }: { rfq: RFQ }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [jobId, setJobId] = useState("");
  const linkedJobId = rfq.job_id?.trim();
  const rfqQueryKey = ["rfqs", rfq.rfq_id];
  const jobQuery = useQuery({
    queryKey: ["rfq-linked-job", linkedJobId],
    queryFn: () => jobApi.getByJobId(linkedJobId!),
    enabled: Boolean(linkedJobId),
  });

  const updateRFQCache = async (updates: Partial<RFQ>) => {
    queryClient.setQueryData<RFQ>(rfqQueryKey, (current) =>
      current ? { ...current, ...updates } : current,
    );
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["rfqs-list"] }),
      queryClient.invalidateQueries({ queryKey: rfqQueryKey }),
    ]);
  };

  const generateMutation = useMutation({
    mutationFn: () => rfqApi.generateJob(rfq.rfq_id),
    onSuccess: async (job) => {
      await updateRFQCache({ job_id: job.job_id, can_generate_job: false });
      toast.success(`Job ${job.job_id} generated.`);
    },
    onError: (error) =>
      toast.error("Could not generate a job.", {
        description: getErrorDescription(error),
      }),
  });
  const linkMutation = useMutation({
    mutationFn: () => rfqApi.linkJob(rfq.rfq_id, jobId.trim()),
    onSuccess: async (updatedRFQ) => {
      setJobId("");
      await updateRFQCache({
        job_id: updatedRFQ.job_id,
        job_type: updatedRFQ.job_type,
        client: updatedRFQ.client,
        client_name: updatedRFQ.client_name,
        can_generate_job: false,
      });
      toast.success(`Job ${updatedRFQ.job_id} linked.`);
    },
    onError: (error) =>
      toast.error("Could not link this job.", {
        description: getErrorDescription(error),
      }),
  });
  const canGenerateJob =
    rfq.can_generate_job ?? (rfq.status === "awarded" && !linkedJobId);

  if (linkedJobId) {
    return (
      <div className="mx-auto w-full max-w-5xl pt-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BriefcaseBusiness className="h-5 w-5" />
              Linked job
            </CardTitle>
            <CardDescription>
              This RFQ is linked to job {linkedJobId}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {jobQuery.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : jobQuery.isError ? (
              <div className="space-y-3">
                <p className="text-sm text-destructive">
                  The job could not be loaded:{" "}
                  {getErrorDescription(jobQuery.error)}
                </p>
                <Button variant="outline" onClick={() => jobQuery.refetch()}>
                  Retry
                </Button>
              </div>
            ) : jobQuery.data ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Job ID">{jobQuery.data.job_id}</Field>
                  <Field label="Job type">
                    {JOB_TYPE_LABELS[jobQuery.data.job_type] ??
                      jobQuery.data.job_type}
                  </Field>
                  <Field label="Status">
                    <Badge variant="secondary" className="capitalize">
                      {jobQuery.data.status.replaceAll("_", " ")}
                    </Badge>
                  </Field>
                  <Field label="Client">
                    {rfq.client_name || `Client #${jobQuery.data.client}`}
                  </Field>
                  <Field label="Created">
                    {formatDateTime(jobQuery.data.created_at)}
                  </Field>
                </div>
                {jobQuery.data.description && (
                  <Field label="Description">{jobQuery.data.description}</Field>
                )}
                <Button
                  onClick={() =>
                    navigate(`/jobs/${encodeURIComponent(linkedJobId)}`)
                  }
                >
                  View full job details
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pt-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BriefcaseBusiness className="h-5 w-5" />
            Generate a job
          </CardTitle>
          <CardDescription>
            {canGenerateJob
              ? "Create a job from this awarded RFQ."
              : "A job can be generated once this RFQ has been awarded."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Permission permission={PERMISSIONS.RFQS_EDIT}>
            <Permission permission={PERMISSIONS.JOBS_CREATE}>
              <Button
                disabled={
                  !canGenerateJob || !rfq.client || generateMutation.isPending
                }
                onClick={() => generateMutation.mutate()}
              >
                {generateMutation.isPending ? "Generating..." : "Generate job"}
              </Button>
              {!rfq.client && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Assign a client to this RFQ before generating a job.
                </p>
              )}
            </Permission>
          </Permission>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Link an existing job
          </CardTitle>
          <CardDescription>
            Use this when the job was created before the RFQ was recorded.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Permission permission={PERMISSIONS.RFQS_EDIT}>
            <form
              className="flex flex-col gap-3 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                if (jobId.trim()) linkMutation.mutate();
              }}
            >
              <Input
                value={jobId}
                onChange={(event) => setJobId(event.target.value)}
                placeholder="Enter the existing job ID"
                aria-label="Existing job ID"
                required
              />
              <Button
                type="submit"
                disabled={!jobId.trim() || linkMutation.isPending}
              >
                {linkMutation.isPending ? "Linking..." : "Link job"}
              </Button>
            </form>
          </Permission>
        </CardContent>
      </Card>
    </div>
  );
}

const TAB_LABELS: Record<string, string> = {
  overview: "Overview",
  notes: "Notes",
  file: "File",
  job: "Job",
  metadata: "Metadata",
};

function formatUserName(user?: RFQReference | null) {
  if (!user) return "—";
  const fullName = `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim();
  return fullName || user.username || `User #${user.id}`;
}

export function RFQFormTab({ rfq }: { rfq: RFQ }) {
  const { setTabDirty } = useDirtyRegistry();
  const queryClient = useQueryClient();
  const config = {
    ...createRFQFormConfig(),
    title: "RFQ overview",
    description: "Review and update the details for this request.",
    submitLabel: "Save changes",
  };

  useEffect(() => () => setTabDirty("overview", false), [setTabDirty]);

  return (
    <div className="mx-auto w-full max-w-5xl pt-4">
      <Permission
        permission={PERMISSIONS.RFQS_EDIT}
        fallback={<RFQOverviewSummary rfq={rfq} />}
      >
        <DynamicForm
          config={config}
          initialData={{ ...rfq }}
          submitEndpoint={`/rfqs/${encodeURIComponent(rfq.rfq_id)}/`}
          submitMethod="PATCH"
          transformData={transformRFQFormData}
          queryKey={["rfqs", rfq.rfq_id]}
          onDirtyChange={(dirty) => setTabDirty("overview", dirty)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ["rfqs-list"] });
          }}
          hideSubmitWhenClean
        />
      </Permission>
    </div>
  );
}

export function RFQOverviewSummary({ rfq }: { rfq: RFQ }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Overview</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="RFQ ID">{rfq.rfq_id}</Field>
          <Field label="Title">{rfq.title}</Field>
          <Field label="Client">{rfq.client_name}</Field>
          <Field label="Job type">
            {rfq.job_type
              ? (JOB_TYPE_LABELS[rfq.job_type] ?? rfq.job_type)
              : "—"}
          </Field>
          <Field label="Status">
            <Badge variant="secondary" className="capitalize">
              {rfq.status.replaceAll("_", " ")}
            </Badge>
          </Field>
          <Field label="Priority">
            <Badge variant="outline" className="capitalize">
              {rfq.priority}
            </Badge>
          </Field>
          <Field label="Deadline">{rfq.deadline}</Field>
          <Field label="Expected delivery">{rfq.expected_delivery_date}</Field>
          <Field label="Quoted amount">
            {rfq.quoted_amount} {rfq.currency}
          </Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Description and terms</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field label="Description">{rfq.description}</Field>
          <Field label="Payment terms">{rfq.payment_terms}</Field>
          <Field label="Delivery terms">{rfq.delivery_terms}</Field>
          <Field label="Warranty terms">{rfq.warranty_terms}</Field>
        </CardContent>
      </Card>
    </div>
  );
}

export function RFQNotesSummary({ rfq }: { rfq: RFQ }) {
  return (
    <div className="mx-auto w-full max-w-5xl pt-4">
      <Card>
        <CardHeader>
          <CardTitle>RFQ notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field label="Notes">{rfq.notes}</Field>
          <Field label="Internal notes">{rfq.internal_notes}</Field>
        </CardContent>
      </Card>
    </div>
  );
}

export function RFQFilesTab({ rfq }: { rfq: RFQ }) {
  const queryClient = useQueryClient();
  const updateRFQCache = async (updatedRFQ: RFQ) => {
    const rfqQueryKey = ["rfqs", rfq.rfq_id];
    queryClient.setQueryData<RFQ>(rfqQueryKey, updatedRFQ);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["rfqs-list"] }),
      queryClient.invalidateQueries({ queryKey: rfqQueryKey }),
    ]);
  };
  const uploadMutation = useMutation({
    mutationFn: (file: File) => rfqApi.uploadAttachment(rfq.rfq_id, file),
    onSuccess: async (updatedRFQ) => {
      await updateRFQCache(updatedRFQ);
      toast.success("RFQ attachment uploaded.");
    },
    onError: (error) =>
      toast.error("Could not upload the RFQ attachment.", {
        description: getErrorDescription(error),
      }),
  });
  const deleteMutation = useMutation({
    mutationFn: () => rfqApi.deleteAttachment(rfq.rfq_id),
    onSuccess: async (updatedRFQ) => {
      await updateRFQCache(updatedRFQ);
      toast.success("RFQ attachment deleted.");
    },
    onError: (error) =>
      toast.error("Could not delete the RFQ attachment.", {
        description: getErrorDescription(error),
      }),
  });

  return (
    <div className="mx-auto w-full max-w-5xl pt-4">
      <Card>
        <CardHeader>
          <CardTitle>RFQ files</CardTitle>
          <CardDescription>
            Files attached to this request for quotation.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {rfq.attachment ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" asChild className="gap-2">
                <a
                  href={rfq.attachment}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Paperclip className="h-4 w-4" />
                  Download attachment
                </a>
              </Button>
              <Permission permission={PERMISSIONS.RFQS_EDIT}>
                <DeleteButton
                  onDelete={() => deleteMutation.mutateAsync()}
                  title="Delete RFQ attachment?"
                  itemLabel="the RFQ attachment"
                  disabled={deleteMutation.isPending || uploadMutation.isPending}
                  size="sm"
                />
              </Permission>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No files are attached to this RFQ.
            </p>
          )}
          <Permission permission={PERMISSIONS.RFQS_EDIT}>
            <div className="space-y-2">
              <Input
                type="file"
                aria-label="Upload or replace RFQ attachment"
                disabled={uploadMutation.isPending || deleteMutation.isPending}
                onChange={(event) => {
                  const input = event.currentTarget;
                  const file = input.files?.[0];
                  input.value = "";
                  if (file) uploadMutation.mutate(file);
                }}
              />
              <p className="text-xs text-muted-foreground">
                Selecting a file uploads it and replaces the current attachment.
              </p>
              {(uploadMutation.isPending || deleteMutation.isPending) && (
                <p className="text-sm text-muted-foreground" role="status">
                  {uploadMutation.isPending
                    ? "Uploading attachment..."
                    : "Deleting attachment..."}
                </p>
              )}
            </div>
          </Permission>
        </CardContent>
      </Card>
    </div>
  );
}

export function RFQMetadataTab({ rfq }: { rfq: RFQ }) {
  return (
    <div className="mx-auto w-full max-w-5xl pt-4">
      <Card>
        <CardHeader>
          <CardTitle>RFQ metadata</CardTitle>
          <CardDescription>
            Record ownership and audit timestamps for this RFQ.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="RFQ ID">{rfq.rfq_id}</Field>
          <Field label="Created by">{formatUserName(rfq.created_by)}</Field>
          <Field label="Submitted by">{formatUserName(rfq.submitted_by)}</Field>
          <Field label="Updated by">{formatUserName(rfq.updated_by)}</Field>
          <Field label="Created at">{formatDateTime(rfq.created_at)}</Field>
          <Field label="Submitted at">
            {formatDateTime(rfq.submission_date)}
          </Field>
          <Field label="Updated at">{formatDateTime(rfq.updated_at)}</Field>
        </CardContent>
      </Card>
    </div>
  );
}

export function RFQDetailPageInner() {
  const navigate = useNavigate();
  const { rfqId } = useParams<{ rfqId: string }>();
  const [activeTab, setActiveTab] = useState("overview");
  const { isAnyDirty, dirtyTabs } = useDirtyRegistry();

  const {
    data: rfq,
    isLoading,
    isError,
    refetch,
  } = useQuery<RFQ>({
    queryKey: ["rfqs", rfqId],
    queryFn: () => rfqApi.get(rfqId!),
    enabled: Boolean(rfqId),
  });
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isAnyDirty && currentLocation.pathname !== nextLocation.pathname,
  );
  const dirtyTabNames = Object.entries(dirtyTabs)
    .filter(([, dirty]) => dirty)
    .map(([key]) => TAB_LABELS[key] ?? key);
  const tabEntries = Object.entries(TAB_LABELS);
  const visibleActiveTab = tabEntries.some(([key]) => key === activeTab)
    ? activeTab
    : (tabEntries[0]?.[0] ?? "overview");

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-6xl py-6 space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError || !rfq) {
    return (
      <div className="container mx-auto py-6 space-y-4">
        <p className="text-sm text-destructive">Unable to load this RFQ.</p>
        <Button variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Button
            variant="ghost"
            className="w-fit px-0"
            onClick={() => navigate("/rfqs")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to RFQs
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {rfq.rfq_id}
            </h1>
            <Badge variant="secondary" className="capitalize">
              {rfq.status.replaceAll("_", " ")}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{rfq.title}</p>
        </div>
      </div>

      <Tabs value={visibleActiveTab} onValueChange={setActiveTab}>
        <TabsList className="mx-auto flex w-fit max-w-full overflow-x-auto">
          {tabEntries.map(([key, label]) => (
            <TabsTrigger key={key} value={key}>
              {label}
              {dirtyTabs[key] && (
                <span className="ml-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent
          value="overview"
          forceMount
          className={visibleActiveTab === "overview" ? undefined : "hidden"}
        >
          <RFQFormTab rfq={rfq} />
        </TabsContent>
        <TabsContent value="notes">
          <RFQNotesSummary rfq={rfq} />
        </TabsContent>
        <TabsContent value="file">
          <RFQFilesTab rfq={rfq} />
        </TabsContent>
        <TabsContent value="job">
          <RFQJobTab rfq={rfq} />
        </TabsContent>
        <TabsContent value="metadata">
          <RFQMetadataTab rfq={rfq} />
        </TabsContent>
      </Tabs>

      <AlertDialog open={blocker.state === "blocked"}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You have unsaved changes</AlertDialogTitle>
            <AlertDialogDescription>
              Unsaved changes in: {dirtyTabNames.join(", ")}. Save or discard
              before leaving this page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => blocker.state === "blocked" && blocker.reset()}
            >
              Stay on page
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => blocker.state === "blocked" && blocker.proceed()}
            >
              Discard &amp; leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function RFQDetailPage() {
  return (
    <DirtyProvider>
      <RFQDetailPageInner />
    </DirtyProvider>
  );
}
