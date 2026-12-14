import type { RouteObject } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import WarehouseListPage from "@/modules/Warehouse/pages/WarehouseListPage";
import WarehouseDetailPage from "@/modules/Warehouse/pages/WarehouseDetailPage";
import WarehouseCreatePage from "@/modules/Warehouse/pages/WarehouseCreatePage";
import WarehouseEditPage from "@/modules/Warehouse/pages/WarehouseEditPage";
import WarehouseFloorPlanPage from "@/modules/Warehouse/pages/WarehouseFloorPlanPage";
import WarehouseOperationsPage from "@/modules/Warehouse/pages/WarehouseOperationsPage";
import WarehouseReportsPage from "@/modules/Warehouse/pages/WarehouseReportsPage";
import { breadcrumbWithParam, protectedPage } from "./protectedPage";

export const warehouseRoutes: RouteObject[] = [
  {
    path: "warehouse",
    element: protectedPage(PERMISSIONS.WAREHOUSE_VIEW, <WarehouseListPage />),
    handle: {
      breadcrumb: "Warehouse",
    },
  },
  {
    path: "warehouse/new",
    element: protectedPage(PERMISSIONS.WAREHOUSE_CREATE, <WarehouseCreatePage />),
    handle: {
      breadcrumb: "Create Warehouse",
    },
  },
  {
    path: "warehouse/reports",
    element: protectedPage(PERMISSIONS.WAREHOUSE_VIEW, <WarehouseReportsPage />),
    handle: {
      breadcrumb: "Warehouse reports",
    },
  },
  {
    path: "warehouse/operations/:section",
    element: protectedPage(PERMISSIONS.WAREHOUSE_VIEW, <WarehouseOperationsPage />),
    handle: {
      breadcrumb: "Warehouse operations",
    },
  },
  {
    path: "warehouse/:warehouseId/floorplan",
    element: protectedPage(PERMISSIONS.WAREHOUSE_VIEW, <WarehouseFloorPlanPage />),
    handle: {
      breadcrumb: "Floor plan",
    },
  },
  {
    path: "warehouse/:warehouseId",
    element: protectedPage(PERMISSIONS.WAREHOUSE_VIEW, <WarehouseDetailPage />),
    handle: {
      breadcrumb: breadcrumbWithParam("Warehouse", "warehouseId"),
    },
  },
  {
    path: "warehouse/:warehouseId/edit",
    element: protectedPage(PERMISSIONS.WAREHOUSE_EDIT, <WarehouseEditPage />),
    handle: {
      breadcrumb: "Edit Warehouse",
    },
  },
];
