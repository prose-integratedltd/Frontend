import { type ReactNode } from "react";
import { Inbox } from "lucide-react";

interface DataTableEmptyProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
}

export function DataTableEmpty({
  title = "No results found",
  description = "No data matches your search or active filters. Try adjustments.",
  icon,
}: DataTableEmptyProps) {
  return (
    <div className="flex min-h-[350px] flex-col items-center justify-center rounded-lg border border-dashed border-muted px-4 py-8 text-center bg-card">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground mb-4">
        {icon || <Inbox className="h-8 w-8 stroke-[1.5]" />}
      </div>
      <h3 className="text-lg font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground max-w-sm">
        {description}
      </p>
    </div>
  );
}
