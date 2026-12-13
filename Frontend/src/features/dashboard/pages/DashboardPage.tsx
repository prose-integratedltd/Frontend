import React, { useCallback } from "react";
import { useAppSelector } from "@/store/hooks";
import { usePermissions } from "@/hooks/usePermissions";
import {
  selectCriticalAlertsCount,
  selectDashboardFilters,
  selectUserRole,
} from "../store/dashboardSelectors";

import { DashboardHeader } from "../components/layout/DashboardHeader";
import { WIDGET_REGISTRY } from "../widget-registry/widgetRegistry";
import { WidgetContainer } from "../widget-registry/WidgetContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { useDashboardQuery } from "@/hooks/useDashboardQuery";
import { formatDateTime } from "../utils/format";

// Full class names so Tailwind can detect them.
const COL_SPAN: Record<number, string> = {
  1: "lg:col-span-1",
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-4",
  6: "lg:col-span-6",
  8: "lg:col-span-8",
  12: "lg:col-span-12",
};

export const DashboardPage: React.FC = () => {
  const filters = useAppSelector(selectDashboardFilters);
  const userId = useAppSelector((state) => state.auth.user?.id ?? "anonymous");
  const userRole = useAppSelector(selectUserRole);
  const { hasAllPermissions } = usePermissions();

  const { data, isLoading, isFetching, isError, refetch } =
    useDashboardQuery(filters, userId);

  const lastUpdated = data?.meta?.generated_at;
  const criticalCount = selectCriticalAlertsCount(data);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  if (isError) {
    return (
      <div className="mx-auto flex max-w-sm flex-col items-center p-12 text-center">
        <AlertCircle className="mb-3 h-7 w-7 text-destructive" />
        <h2 className="text-sm font-semibold">
          The dashboard could not be loaded
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Check your network connection or whether the server is available,
          then try again.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={handleRefresh}
        >
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader onRefresh={handleRefresh} isFetching={isFetching} />

      <main className="flex-1 p-3 sm:p-4">
        <div className="mx-auto w-full max-w-[1600px] space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Operations dashboard
              </h1>
              <p className="text-sm text-muted-foreground">
                {lastUpdated
                  ? `Last updated ${formatDateTime(lastUpdated, lastUpdated)}`
                  : "Loading latest data"}
              </p>
            </div>

            {criticalCount > 0 && (
              <div className="inline-flex items-center gap-2 text-sm font-medium text-destructive">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-destructive"
                />
                {criticalCount} critical{" "}
                {criticalCount === 1 ? "alert" : "alerts"}
              </div>
            )}
          </div>

          {isLoading || !data ? (
            <div className="grid grid-cols-12 gap-4">
              <Skeleton className="col-span-12 h-52 rounded-lg" />
              <Skeleton className="col-span-12 h-80 rounded-lg lg:col-span-8" />
              <Skeleton className="col-span-12 h-80 rounded-lg lg:col-span-4" />
              <Skeleton className="col-span-12 h-80 rounded-lg lg:col-span-8" />
              <Skeleton className="col-span-12 h-80 rounded-lg lg:col-span-4" />
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-4">
              {WIDGET_REGISTRY.map((widget) => {
                const hasPermission = hasAllPermissions(
                  widget.requiredPermissions,
                );
                const isRoleAllowed =
                  !widget.allowedRoles || widget.allowedRoles.includes(userRole);

                if (!isRoleAllowed || !hasPermission) return null;

                const WidgetComponent = widget.component;

                return (
                  <div
                    key={widget.id}
                    className={`col-span-12 min-w-0 ${
                      COL_SPAN[widget.gridSpan.cols] ?? "lg:col-span-12"
                    }`}
                  >
                    <WidgetContainer
                      title={widget.title}
                      hasPermission={hasPermission}
                    >
                      <WidgetComponent data={data} />
                    </WidgetContainer>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
