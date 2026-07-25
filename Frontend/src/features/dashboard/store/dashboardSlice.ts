import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { DashboardFilterState } from "../types/dashboardContract";

interface DashboardUIState {
  filters: DashboardFilterState;
  isFullscreen: boolean;
  activeLayoutProfile: string;
}

const initialState: DashboardUIState = {
  filters: {
    dateRange: {
      start: new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0],
      end: new Date().toISOString().split("T")[0],
    },
  },
  isFullscreen: false,
  activeLayoutProfile: "default",
};

export const dashboardSlice = createSlice({
  name: "dashboardUI",
  initialState,
  reducers: {
    setFilters: (
      state,
      action: PayloadAction<Partial<DashboardFilterState>>,
    ) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    toggleFullscreen: (state) => {
      state.isFullscreen = !state.isFullscreen;
    },
  },
});

export const { setFilters, resetFilters, toggleFullscreen } =
  dashboardSlice.actions;
export default dashboardSlice.reducer;
