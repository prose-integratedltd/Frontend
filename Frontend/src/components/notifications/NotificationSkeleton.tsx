import { Skeleton } from "@/components/ui/skeleton";

interface NotificationSkeletonProps {
  count?: number;
}

export function NotificationSkeleton({
  count = 5,
}: NotificationSkeletonProps) {
  return (
    <div className="space-y-2 p-2">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex items-start gap-3 rounded-lg border p-4"
        >
          <Skeleton className="h-10 w-10 rounded-lg shrink-0" />

          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-40" />

            <Skeleton className="h-3 w-full" />

            <Skeleton className="h-3 w-2/3" />

            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}