import { AlertOctagon, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DataTableErrorProps {
  error?: Error | null;
  onRetry?: () => void;
}

export function DataTableError({
  error,
  onRetry,
}: DataTableErrorProps) {
  const errorMessage = error?.message || "An unexpected error occurred while fetching table data.";

  return (
    <div className="flex min-h-[350px] flex-col items-center justify-center rounded-md border border-destructive/20 bg-destructive/5 px-4 py-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-4">
        <AlertOctagon className="h-8 w-8 stroke-[1.5]" />
      </div>
      <h3 className="text-lg font-semibold tracking-tight text-foreground">
        Failed to load data
      </h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm mb-6">
        {errorMessage}
      </p>
      {onRetry && (
        <Button 
          variant="outline" 
          onClick={onRetry}
          className="gap-2 border-destructive/20 hover:bg-destructive/10 hover:text-destructive"
        >
          <RotateCcw className="h-4 w-4" />
          Try Again
        </Button>
      )}
    </div>
  );
}