import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { noteConfig } from "@/modules/Jobs/forms/configs/note.config";
import { DeleteButton } from "@/components/DeleteButton";
import { noteApi } from "@/modules/Jobs/api";
import type { Note, NoteCreatePayload } from "@/modules/Jobs/types";

interface Props {
  jobId: number | string;
}

export function NotesTab({ jobId }: Props) {
  const queryClient = useQueryClient();

  const { data: notes, isLoading } = useQuery({
    queryKey: ["jobs", jobId, "notes"],
    queryFn: () => noteApi.list(jobId),
  });

  const createMutation = useMutation({
    mutationFn: (payload: NoteCreatePayload) => noteApi.create(jobId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "notes"] });
    },
    onError: () => toast.error("Failed to post note"),
  });

  const deleteMutation = useMutation({
    mutationFn: (noteId: number) => noteApi.delete(jobId, noteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "notes"] });
    },
    onError: () => toast.error("Failed to delete note"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-3">Add Note</h3>
        <Permission permission={PERMISSIONS.JOB_NOTE_CREATE}>
          <DynamicForm
            config={noteConfig}
            onSubmit={(data) =>
              createMutation.mutateAsync(data as NoteCreatePayload)
            }
          />
        </Permission>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <>
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </>
        ) : !notes?.length ? (
          <p className="text-center text-muted-foreground py-6">
            No notes yet.
          </p>
        ) : (
          notes.map((note: Note) => (
            <div
              key={note.id}
              className="flex items-start justify-between rounded-lg border p-3"
            >
              <div>
                <p className="text-sm">{note.comment}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(note.created_at).toLocaleString()}
                </p>
              </div>
              <Permission permission={PERMISSIONS.JOB_NOTE_DELETE}>
                <DeleteButton
                  onDelete={() => deleteMutation.mutateAsync(note.id)}
                  itemLabel="this note"
                />
              </Permission>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
