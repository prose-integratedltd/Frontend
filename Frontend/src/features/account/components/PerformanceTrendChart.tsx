import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AccountPerformanceTrendPoint } from "../types/accountTypes";

interface PerformanceTrendChartProps {
  data: AccountPerformanceTrendPoint[];
}

export function PerformanceTrendChart({ data }: PerformanceTrendChartProps) {
  return (
    <div className="h-64 w-full sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="accountCompletionFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f766e" stopOpacity={0.24} />
              <stop offset="100%" stopColor="#0f766e" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 5" className="stroke-border" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            minTickGap={16}
            className="text-[10px] text-muted-foreground"
          />
          <YAxis
            allowDecimals={false}
            width={32}
            tickLine={false}
            axisLine={false}
            className="text-[10px] text-muted-foreground"
          />
          <Tooltip
            cursor={{ stroke: "#0f766e", strokeDasharray: "4 4" }}
            contentStyle={{
              borderRadius: 8,
              border: "1px solid var(--border)",
              background: "var(--card)",
              color: "var(--foreground)",
            }}
            formatter={(value) => [value ?? 0, "Tasks completed"]}
          />
          <Area
            type="monotone"
            dataKey="completed"
            stroke="#0f766e"
            strokeWidth={2.5}
            fill="url(#accountCompletionFill)"
            activeDot={{ r: 4, fill: "#0f766e", stroke: "var(--card)", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}