import type React from "react";
import type { PermissionCode } from "@/constants/permissions";
import type {
  DashboardResponse,
  DashboardRole,
} from "../types/dashboardContract";
import { KPIGrid } from "../components/kpi/KPIGrid";
import { RevenueTrendChart } from "../components/charts/RevenueTrendChart";
import { AlertsPanel } from "../components/alerts/AlertsPanel";
import { DepartmentWorkloadChart } from "../components/charts/DepartmentWorkloadChart";
import { RecentJobsTable } from "../components/tables/RecentJobsTable";
import { AuditActivityFeed } from "../components/feed/AuditActivityFeed";

export interface WidgetDefinition {
  id: string;
  title: string;
  requiredPermissions: PermissionCode[];
  allowedRoles?: DashboardRole[];
  gridSpan: {
    cols: 1 | 2 | 3 | 4 | 6 | 8 | 12;
    rows?: number;
  };
  component: React.ComponentType<{ data: DashboardResponse }>;
}

// Spans are chosen so every row fills the 12-column grid:
// 12 / 8 + 4 / 8 + 4 / 12
export const WIDGET_REGISTRY: WidgetDefinition[] = [
  {
    id: "kpi_summary_grid",
    title: "Key performance indicators",
    requiredPermissions: [],
    gridSpan: { cols: 12 },
    component: KPIGrid,
  },
  {
    id: "revenue_trend_chart",
    title: "Paid revenue trend",
    requiredPermissions: [],
    gridSpan: { cols: 8 },
    component: RevenueTrendChart,
  },
  {
    id: "dept_workload_chart",
    title: "Active jobs by department",
    requiredPermissions: [],
    gridSpan: { cols: 4 },
    component: DepartmentWorkloadChart,
  },
  {
    id: "recent_jobs_table",
    title: "Recently created jobs",
    requiredPermissions: [],
    gridSpan: { cols: 8 },
    component: RecentJobsTable,
  },
  {
    id: "alerts_panel",
    title: "Operational alerts",
    requiredPermissions: [],
    gridSpan: { cols: 4 },
    component: AlertsPanel,
  },
  {
    id: "audit_activity_feed",
    title: "Audit activity",
    requiredPermissions: [],
    gridSpan: { cols: 12 },
    component: AuditActivityFeed,
  },
];
