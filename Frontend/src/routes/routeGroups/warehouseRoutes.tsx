import type { RouteObject } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import WarehouseListPage from "@/modules/Warehouse/pages/WarehouseListPage";
import WarehouseDetailPage from "@/modules/Warehouse/pages/WarehouseDetailPage";
import WarehouseCreatePage from "@/modules/Warehouse/pages/WarehouseCreatePage";
import WarehouseEditPage from "@/modules/Warehouse/pages/WarehouseEditPage";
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
