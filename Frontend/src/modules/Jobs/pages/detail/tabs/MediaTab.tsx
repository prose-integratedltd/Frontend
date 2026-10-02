import { useCallback, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Dropzone from "react-dropzone";
import { UploadCloud, Pencil } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { DeleteButton } from "@/components/DeleteButton";
import type { JobMedia } from "@/modules/Jobs/types";
import { jobMediaApi } from "@/modules/Jobs/api";

interface Props {
  jobId: number | string;
}

function CaptionEditor({
  media,
  onSave,
}: {
  media: JobMedia;
  onSave: (caption: string) => void;
}) {
  const [caption, setCaption] = useState(media.caption);

  return (
    <div className="space-y-2 p-1">
      <Input
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Caption"
      />
      <Button size="sm" className="w-full" onClick={() => onSave(caption)}>
        Save
      </Button>
    </div>
  );
}

export function MediaTab({ jobId }: Props) {
  const queryClient = useQueryClient();

  const { data: media, isLoading } = useQuery({
    queryKey: ["jobs", jobId, "media"],
    queryFn: () => jobMediaApi.list(jobId),
  });

  const captionMutation = useMutation({
    mutationFn: ({ id, caption }: { id: number; caption: string }) =>
      jobMediaApi.update(jobId, id, { caption }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "media"] });
    },
    onError: () => {
      toast.error("Failed to update caption");
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => jobMediaApi.upload(jobId, { file }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "media"] });
    },
    onError: () => {
      toast.error("Upload failed", { description: "Please try again." });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => jobMediaApi.delete(jobId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "media"] });
    },
    onError: () => toast.error("Failed to delete this media"),
  });

  const handleDrop = useCallback(
    (files: File[]) => {
      files.forEach((file) => uploadMutation.mutate(file));
    },
    [uploadMutation],
  );

  function VideoPreview({ item }: { item: JobMedia }) {
    const videoRef = useRef<HTMLVideoElement>(null);

    const handleMouseEnter = () => {
      videoRef.current?.play();
    };

    const handleMouseLeave = () => {
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    };

    return (
      <video
        ref={videoRef}
        src={item.file}
        poster={item.thumbnail ?? undefined}
        className="h-full w-full object-cover"
        muted
        playsInline
        preload="metadata"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      />
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Media</h3>

      <Permission permission={PERMISSIONS.JOB_MEDIA_CREATE}>
        <Dropzone
          onDrop={handleDrop}
          accept={{ "image/*": [], "video/*": [] }}
          multiple
        >
          {({ getRootProps, getInputProps, isDragActive }) => (
            <div
              {...getRootProps()}
              className={`flex min-h-32 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25"
              }`}
            >
              <input {...getInputProps()} />
              <div className="space-y-2">
                <UploadCloud className="mx-auto h-6 w-6 text-muted-foreground" />
                <p className="text-sm font-medium">
                  {isDragActive
                    ? "Drop files here..."
                    : "Drag & drop images or video"}
                </p>
                <p className="text-xs text-muted-foreground">
                  or click to browse
                </p>
              </div>
            </div>
          )}
        </Dropzone>
      </Permission>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {media?.map((item: JobMedia) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-lg border"
            >
              {item.is_image ? (
                <img
                  src={item.thumbnail ?? item.file}
                  alt={item.caption || "Job media"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <VideoPreview key={item.id} item={item} />
              )}

              <div className="absolute inset-0 flex items-start justify-end gap-1 bg-black/0 p-1.5 opacity-0 transition-opacity group-hover:bg-black/30 group-hover:opacity-100">
                <Permission permission={PERMISSIONS.JOB_MEDIA_EDIT}>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button size="icon" variant="secondary" className="h-7 w-7">
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-56">
                      <CaptionEditor
                        media={item}
                        onSave={(caption) => {
                          captionMutation.mutate({ id: item.id, caption });
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </Permission>

                <Permission permission={PERMISSIONS.JOB_MEDIA_DELETE}>
                  <DeleteButton
                    onDelete={() => deleteMutation.mutateAsync(item.id)}
                    itemLabel={`"${item.caption}"`}
                  />
                </Permission>
              </div>

              {item.caption && (
                <p className="truncate bg-background/90 px-2 py-1 text-xs">
                  {item.caption}
                </p>
              )}
            </div>
          ))}

          {!isLoading && !media?.length && (
            <p className="col-span-full text-center text-muted-foreground py-6">
              No media yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
