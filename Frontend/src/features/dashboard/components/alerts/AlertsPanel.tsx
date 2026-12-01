
import  { memo } from 'react';

import { AlertCircle, Clock, FileWarning, Truck, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AlertItem, DashboardResponse } from '../../types/dashboardContract';

const getCategoryIcon = (category: AlertItem['category']) => {
  switch (category) {
    case 'SLA_VIOLATION':
      return <Clock className="h-4 w-4 text-destructive shrink-0" />;
    case 'UNINVOICED_JOB':
      return <FileWarning className="h-4 w-4 text-amber-500 shrink-0" />;
    case 'DELAYED_DELIVERY':
      return <Truck className="h-4 w-4 text-amber-600 shrink-0" />;
    case 'OVERDUE_RFQ':
    case 'OVERDUE_TICKET':
      return <Clock className="h-4 w-4 text-amber-600 shrink-0" />;
    case 'MAINTENANCE_DUE':
    default:
      return <AlertCircle className="h-4 w-4 text-destructive shrink-0" />;
  }
};

export const AlertsPanel = memo(({ data }: { data: DashboardResponse }) => {
  if (!data.alerts || data.alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center">
        <ShieldAlert className="h-8 w-8 text-muted-foreground/30 mb-2" />
        <span className="text-xs text-muted-foreground">NO ACTIVE OPERATIONAL ALERTS</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {data.alerts.map((alert) => (
        <div
          key={alert.id}
          className={`p-2.5 border bg-background flex flex-col gap-1.5 transition-colors ${
            alert.priority === 'CRITICAL'
              ? 'border-l-4 border-l-destructive border-border/80 bg-destructive/5'
              : 'border-l-4 border-l-amber-500 border-border/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getCategoryIcon(alert.category)}
              <span className="text-xs font-bold tracking-tight uppercase text-foreground">
                {alert.title}
              </span>
            </div>
            <Badge
              variant="outline"
              className={`rounded-lg text-[9px] px-1 py-0 uppercase ${
                alert.priority === 'CRITICAL'
                  ? 'border-destructive text-destructive bg-destructive/10'
                  : 'border-amber-500 text-amber-700 dark:text-amber-400 bg-amber-500/10'
              }`}
            >
              {alert.priority}
            </Badge>
          </div>

          <p className="text-[11px] text-muted-foreground leading-snug">{alert.description}</p>

          <div className="flex items-center justify-between pt-1 border-t border-border/40 text-[10px] text-muted-foreground">
            <span>Logged: {alert.created_at}</span>
            {alert.action_url && (
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-[10px] text-primary uppercase font-bold hover:underline"
                onClick={() => window.location.href = alert.action_url!}
              >
                View item &rarr;
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
});

AlertsPanel.displayName = 'AlertsPanel';