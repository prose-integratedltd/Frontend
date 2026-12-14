// src/features/jobs/detail/tabs/TimeTab.tsx
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Flag, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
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
import { updateLogConfig } from "@/modules/Jobs/forms/configs/update-log.config";
import { DeleteButton } from "@/components/DeleteButton";
import { updateLogApi } from "@/modules/Jobs/api";
import type { UpdateLog, UpdateLogCreatePayload } from "@/modules/Jobs/types";

interface Props {
  jobId: number | string;
}

export function TimeTab({ jobId }: Props) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: logs, isLoading } = useQuery({
    queryKey: ["jobs", jobId, "update-logs"],
    queryFn: () => updateLogApi.list(jobId),
  });

  const createMutation = useMutation({
    mutationFn: (payload: UpdateLogCreatePayload) =>
      updateLogApi.create(jobId, payload),
    onSuccess: () => {
      toast.success("Update posted.");
      setDialogOpen(false);
      queryClient.invalidateQueries({
        queryKey: ["jobs", jobId, "update-logs"],
      });
    },
    onError: () => toast.error("Failed to post update"),
  });

  const deleteMutation = useMutation({
    mutationFn: (logId: number) => updateLogApi.delete(jobId, logId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["jobs", jobId, "update-logs"],
      });
    },
    onError: () => toast.error("Failed to delete this update"),
  });

  const updateCompletionMutation = useMutation({
    mutationFn: ({
      logId,
      is_completed,
    }: {
      logId: number;
      is_completed: boolean;
    }) => updateLogApi.update(jobId, logId, { is_completed }),
    onMutate: async ({ logId, is_completed }) => {
      await queryClient.cancelQueries({
        queryKey: ["jobs", jobId, "update-logs"],
      });

      const previousLogs = queryClient.getQueryData<UpdateLog[]>([
        "jobs",
        jobId,
        "update-logs",
      ]);

      queryClient.setQueryData<UpdateLog[]>(
        ["jobs", jobId, "update-logs"],
        (current) =>
          current?.map((log) =>
            log.id === logId ? { ...log, is_completed } : log,
          ) ?? [],
      );

      return { previousLogs };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousLogs) {
        queryClient.setQueryData<UpdateLog[]>(
          ["jobs", jobId, "update-logs"],
          context.previousLogs,
        );
      }
      toast.error("Failed to update completion status");
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["jobs", jobId, "update-logs"],
      });
    },
  });

  const completedCount =
    logs?.filter((log: UpdateLog) => log.is_completed).length ?? 0;
  const totalCount = logs?.length ?? 0;
  const progressValue = totalCount ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Timeline</h3>

        <Permission permission={PERMISSIONS.JOB_UPDATE_CREATE}>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Add Update
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Update</DialogTitle>
              </DialogHeader>
              <DynamicForm
                config={updateLogConfig}
                onSubmit={(data) =>
                  createMutation.mutateAsync(data as UpdateLogCreatePayload)
                }
              />
            </DialogContent>
          </Dialog>
        </Permission>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : !logs?.length ? (
        <p className="text-center text-muted-foreground py-6">
          No updates yet.
        </p>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Completion progress</p>
                <p className="text-sm text-muted-foreground">
                  {completedCount} of {totalCount} items completed
                </p>
              </div>
              <div className="flex-1 max-w-56">
                <Progress value={progressValue} />
              </div>
            </div>
          </div>

          <ol className="relative space-y-4 border-l pl-4">
            {logs.map((log: UpdateLog) => (
              <li key={log.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
                <div className="flex items-start justify-between gap-3 rounded-lg border p-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium">{log.title}</p>
                      {log.is_milestone && (
                        <Badge variant="secondary">
                          <Flag className="mr-1 h-3 w-3" />
                          Milestone
                        </Badge>
                      )}
                      {log.is_completed && (
                        <Badge variant="secondary">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          Completed
                        </Badge>
                      )}
                      {log.is_external && (
                        <Badge variant="outline">Client-visible</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {log.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(log.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      Mark completed
                    </span>
                    <Permission permission={PERMISSIONS.JOB_UPDATE_EDIT}>
                      <Switch
                        size="sm"
                        checked={log.is_completed}
                        disabled={updateCompletionMutation.isPending}
                        onCheckedChange={(checked) =>
                          updateCompletionMutation.mutate({
                            logId: log.id,
                            is_completed: checked,
                          })
                        }
                      />
                    </Permission>
                    <Permission permission={PERMISSIONS.JOB_UPDATE_DELETE}>
                      <DeleteButton
                        onDelete={() => deleteMutation.mutateAsync(log.id)}
                        itemLabel={`"${log.title}"`}
                      />
                    </Permission>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
