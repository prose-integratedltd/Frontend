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

export const WIDGET_REGISTRY: WidgetDefinition[] = [
  {
    id: "kpi_summary_grid",
    title: "Operational Key Performance Indicators",
    requiredPermissions: [],
    gridSpan: { cols: 12 },
    component: KPIGrid,
  },
  {
    id: "revenue_trend_chart",
    title: "Paid Revenue Trend",
    requiredPermissions: [],
    gridSpan: { cols: 8 },
    component: RevenueTrendChart,
  },
  {
    id: "dept_workload_chart",
    title: "Active Jobs by Department",
    requiredPermissions: [],
    gridSpan: { cols: 6 },
    component: DepartmentWorkloadChart,
  },
  {
    id: "alerts_panel",
    title: "Critical Operational Alerts",
    requiredPermissions: [],
    gridSpan: { cols: 6 },
    component: AlertsPanel,
  },

  {
    id: "recent_jobs_table",
    title: "Recently Created Jobs",
    requiredPermissions: [],
    gridSpan: { cols: 12 },
    component: RecentJobsTable,
  },

  {
    id: "audit_activity_feed",
    title: "System Operational Audit Feed",
    requiredPermissions: [],
    gridSpan: { cols: 12 },
    component: AuditActivityFeed,
  },
];
