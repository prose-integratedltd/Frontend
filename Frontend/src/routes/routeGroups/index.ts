import type { RouteObject } from "react-router-dom";
import { generalRoutes } from "./generalRoutes";
import { reportRoutes } from "./reportRoutes";
import { jobRoutes } from "./jobRoutes";
import { invoiceRoutes } from "./invoiceRoutes";
import { clientRoutes } from "./clientRoutes";
import { assetRoutes } from "./assetRoutes";
import { taskRoutes } from "./taskRoutes";
import { todoRoutes } from "./todoRoutes";
import { ticketRoutes } from "./ticketRoutes";
import { rfqRoutes } from "./rfqRoutes";
import { warehouseRoutes } from "./warehouseRoutes";

export const appRoutes: RouteObject[] = [
  ...generalRoutes,
  ...reportRoutes,
  ...jobRoutes,
  ...invoiceRoutes,
  ...clientRoutes,
  ...assetRoutes,
  ...taskRoutes,
  ...todoRoutes,
  ...ticketRoutes,
  ...rfqRoutes,
  ...warehouseRoutes,
];
