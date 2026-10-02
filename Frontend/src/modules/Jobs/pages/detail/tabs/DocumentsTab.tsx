// src/features/jobs/detail/tabs/DocumentsTab.tsx
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import { DynamicForm } from "@/components/forms/DynamicForm";

import { jobDocumentConfig } from "@/modules/Jobs/forms/configs/jobDocument.config";
import { DeleteButton } from "@/components/DeleteButton";
import {
  DOCUMENT_TYPES,
  type JobDocument,
  type JobDocumentUploadPayload,
} from "@/modules/Jobs/types";
import { jobDocumentApi } from "@/modules/Jobs/api";

interface Props {
  jobId: number | string;
}

const typeLabel = (value: string) =>
  DOCUMENT_TYPES.find((t) => t.value === value)?.label ?? value;

export function DocumentsTab({ jobId }: Props) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: documents, isLoading } = useQuery({
    queryKey: ["jobs", jobId, "documents"],
    queryFn: () => jobDocumentApi.list(jobId),
  });

  const uploadMutation = useMutation({
    mutationFn: (payload: JobDocumentUploadPayload) =>
      jobDocumentApi.upload(jobId, payload),
    onSuccess: () => {
      toast.success("Document uploaded.");
      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "documents"] });
    },
    onError: () => {
      toast.error("Upload failed", { description: "Please try again." });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => jobDocumentApi.delete(jobId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "documents"] });
    },
  });

  const handleSubmit = (data: unknown) => {
    const values = data as {
      file: File;
      document_type: string;
      title?: string;
      description?: string;
    };
    uploadMutation.mutate({
      file: values.file,
      document_type:
        values.document_type as JobDocumentUploadPayload["document_type"],
      title: values.title,
      description: values.description,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Documents</h3>

        <Permission permission={PERMISSIONS.JOB_DOCUMENT_CREATE}>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Upload Document
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload Document</DialogTitle>
              </DialogHeader>
              <DynamicForm
                config={jobDocumentConfig}
                onSubmit={handleSubmit}
                isLoading={false}
              />
            </DialogContent>
          </Dialog>
        </Permission>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : !documents?.length ? (
        <p className="text-center text-muted-foreground py-6">
          No documents yet.
        </p>
      ) : (
        <div className="space-y-2">
          {documents.map((doc: JobDocument) => (
            <div
              key={doc.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="h-5 w-5 text-muted-foreground shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">
                      {doc.title || doc.file.split("/").pop()}
                    </span>
                    <Badge variant="secondary">
                      {typeLabel(doc.document_type)}
                    </Badge>
                  </div>
                  {doc.description && (
                    <p className="text-sm text-muted-foreground truncate">
                      {doc.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Button size="icon" variant="ghost" asChild>
                  <a href={doc.file} target="_blank" rel="noreferrer" download>
                    <Download className="h-4 w-4" />
                  </a>
                </Button>
                <Permission permission={PERMISSIONS.JOB_DOCUMENT_DELETE}>
                  <DeleteButton
                    onDelete={() => deleteMutation.mutateAsync(doc.id)}
                    itemLabel="this document"
                  />
                </Permission>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
