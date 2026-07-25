import type { RootState } from "@/store";
import { createSelector } from "@reduxjs/toolkit";
import type { DashboardResponse } from "../types/dashboardContract";

const selectDasboardState = (state: RootState) => state.dashboardUI;
export const selectDashboardFilters = createSelector([selectDasboardState], (uiState) => uiState.filters)

export const selectFullscreen = createSelector([selectDasboardState], (uiState) => uiState.isFullscreen)
export const selectActiveLayoutProfile = createSelector([selectDasboardState], (uiState) => uiState.activeLayoutProfile)

export const selectUserPermissions = (state: RootState) => state.auth.user?.permissions ?? []
export const selectUserRole = (state: RootState) => state.auth.user?.roles ?? ['ADMIN']

export const selectCriticalAlertsCount = (data?: DashboardResponse):number=>{
    return data?.alerts?.filter((a)=>a.priority === 'CRITICAL').length ?? 0;
}
