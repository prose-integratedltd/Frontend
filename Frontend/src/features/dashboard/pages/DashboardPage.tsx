import React, { useCallback } from "react";
import { useAppSelector } from "@/store/hooks";
import { usePermissions } from "@/hooks/usePermissions";
import {
  selectDashboardFilters,
  selectUserRole,
} from "../store/dashboardSelectors";

import { DashboardHeader } from "../components/layout/DashboardHeader";
import { WIDGET_REGISTRY } from "../widget-registry/widgetRegistry";
import { WidgetContainer } from "../widget-registry/WidgetContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import { useDashboardQuery } from "@/hooks/useDashboardQuery";

export const DashboardPage: React.FC = () => {
  const filters = useAppSelector(selectDashboardFilters);
  const userId = useAppSelector((state) => state.auth.user?.id ?? "anonymous");
  const userRole = useAppSelector(selectUserRole);
  const { hasAllPermissions } = usePermissions();

  const { data, isLoading, isFetching, isError, refetch } =
    useDashboardQuery(filters, userId);

  const lastUpdated = data?.meta?.generated_at;

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  if (isError) {
    return (
      <div className="p-8 text-center">
        <AlertCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
        <h2 className="text-sm font-bold uppercase tracking-wider text-destructive">
          Failed to Load Operational Dashboard
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Check network connection or backend availability.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <DashboardHeader onRefresh={handleRefresh} isFetching={isFetching} />

      <main className="p-3 sm:p-4 flex-1">
        <div className="mx-auto w-full max-w-[1600px] space-y-3">
          <section className="rounded-lg border border-border/70 bg-background/80 px-4 py-3 shadow-sm">
            <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
                  Informatics & KPI Tracking
                </p>
                <h1 className="text-lg font-semibold text-foreground">
                  Live Dashboard
                </h1>
              </div>
              <div className="text-[11px] text-muted-foreground">
                {lastUpdated ? `Updated ${lastUpdated}` : "Synchronizing data..."}
              </div>
            </div>
          </section>

          {isLoading || !data ? (
            <div className="grid grid-cols-12 gap-3">
              <Skeleton className="col-span-12 h-20 rounded-lg" />
              <Skeleton className="col-span-8 h-72 rounded-lg" />
              <Skeleton className="col-span-4 h-72 rounded-lg" />
              <Skeleton className="col-span-6 h-64 rounded-lg" />
              <Skeleton className="col-span-6 h-64 rounded-lg" />
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-3">
              {WIDGET_REGISTRY.map((widget) => {
                const hasPermission = hasAllPermissions(widget.requiredPermissions);
                const isRoleAllowed =
                  !widget.allowedRoles || widget.allowedRoles.includes(userRole[0]);

                if (!isRoleAllowed) return null;

                const WidgetComponent = widget.component;

                return (
                  <div
                    key={widget.id}
                    className={`col-span-12 ${
                      widget.gridSpan.cols === 8
                        ? "lg:col-span-8"
                        : widget.gridSpan.cols === 6
                          ? "lg:col-span-6"
                          : widget.gridSpan.cols === 4
                            ? "lg:col-span-4"
                            : "col-span-12"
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
