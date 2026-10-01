import { Check } from "lucide-react";
import type { AccountRecentCompletion } from "../types/accountTypes";

interface RecentCompletionsProps {
  items: AccountRecentCompletion[];
}

export function RecentCompletions({ items }: RecentCompletionsProps) {
  if (!items.length) {
    return (
      <div className="grid min-h-36 place-items-center px-5 text-center text-sm text-muted-foreground">
        No tasks were completed in this period.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {items.map((item) => (
        <li key={item.id} className="flex min-w-0 items-center gap-3 px-5 py-3.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
            <Check className="size-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
            {item.title}
          </span>
          <time className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {new Date(item.completed_at).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </time>
        </li>
      ))}
    </ul>
  );
}