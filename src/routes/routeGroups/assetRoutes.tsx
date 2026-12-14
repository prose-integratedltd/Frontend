import type { RouteObject } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import AssetListPage from "@/modules/Assets/pages/AssetListPage";
import AssetDetailPage from "@/modules/Assets/pages/AssetDetailPage";
import AssetCreatePage from "@/modules/Assets/pages/AssetCreatePage";
import AssetEditPage from "@/modules/Assets/pages/AssetEditPage";
import AssetSummaryPage from "@/modules/Assets/pages/AssetSummaryPage";
import { breadcrumbWithParam, protectedPage } from "./protectedPage";

export const assetRoutes: RouteObject[] = [
  {
    path: "assets",
    element: protectedPage(PERMISSIONS.ASSETS_VIEW, <AssetListPage />),
    handle: {
      breadcrumb: "Assets",
    },
  },
  {
    path: "assets/new",
    element: protectedPage(PERMISSIONS.ASSETS_CREATE, <AssetCreatePage />),
    handle: {
      breadcrumb: "Create Asset",
    },
  },
  {
    path: "assets/:assetId",
    element: protectedPage(PERMISSIONS.ASSETS_VIEW, <AssetDetailPage />),
    handle: {
      breadcrumb: breadcrumbWithParam("Asset", "assetId"),
    },
  },
  {
    path: "assets/:assetId/edit",
    element: protectedPage(PERMISSIONS.ASSETS_EDIT, <AssetEditPage />),
    handle: {
      breadcrumb: "Edit Asset",
    },
  },
  {
    path: "assets/summary/",
    element: protectedPage(PERMISSIONS.ASSETS_VIEW, <AssetSummaryPage />),
    handle: {
      breadcrumb: "Asset Summary & KPI",
    },
  },
];
