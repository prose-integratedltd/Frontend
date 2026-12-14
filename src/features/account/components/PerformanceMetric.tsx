import { Minus, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";

interface PerformanceMetricProps {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: "green" | "blue" | "orange" | "red";
  trend?: "up" | "down" | "flat";
}

const toneStyles = {
  green: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  blue: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  orange: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  red: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export function PerformanceMetric({
  label,
  value,
  detail,
  icon: Icon,
  tone,
  trend,
}: PerformanceMetricProps) {
  return (
    <article className="min-w-0 rounded-lg border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 truncate text-2xl font-semibold tabular-nums text-foreground">
            {value}
          </p>
        </div>
        <span className={`grid size-9 shrink-0 place-items-center rounded-md ${toneStyles[tone]}`}>
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 flex min-h-5 items-center gap-1.5 text-xs text-muted-foreground">
        {trend && (
          trend === "up" ? (
            <TrendingUp className="size-3.5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
          ) : trend === "down" ? (
            <TrendingDown className="size-3.5 text-rose-700 dark:text-rose-300" aria-hidden="true" />
          ) : (
            <Minus className="size-3.5 text-muted-foreground" aria-hidden="true" />
          )
        )}
        <span className="truncate">{detail}</span>
      </p>
    </article>
  );
}