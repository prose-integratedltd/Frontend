import { memo } from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { KPIMetric } from '../../types/dashboardContract';

export const KPICard = memo(({ metric }: { metric: KPIMetric }) => {
  return (
    <Card className="rounded-lg">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-2.5 pb-1">
        <CardTitle className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {metric.label}
        </CardTitle>
        <span className="text-[10px] text-muted-foreground/70">
          {metric.comparisonPeriod}
        </span>
      </CardHeader>

      <CardContent className="p-2.5 pt-0">
        <div className="flex items-baseline justify-between">
          <div className="text-xl font-bold tracking-tight text-foreground">
            {metric.value}{' '}
            {metric.unit && (
              <span className="text-xs font-normal text-muted-foreground">
                {metric.unit}
              </span>
            )}
          </div>

          <div
            className={`flex items-center text-xs font-semibold ${
              metric.trendDirection === 'up'
                ? 'text-emerald-600'
                : metric.trendDirection === 'down'
                ? 'text-destructive'
                : 'text-muted-foreground'
            }`}
          >
            {metric.trendDirection === 'up' && (
              <ArrowUpRight className="mr-0.5 h-3.5 w-3.5" />
            )}
            {metric.trendDirection === 'down' && (
              <ArrowDownRight className="mr-0.5 h-3.5 w-3.5" />
            )}
            {metric.trendDirection === 'neutral' && (
              <Minus className="mr-0.5 h-3.5 w-3.5" />
            )}
            {metric.changePct > 0 ? `+${metric.changePct}%` : `${metric.changePct}%`}
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

KPICard.displayName = 'KPICard';