import { Fragment } from "react";
import { Link, useLocation, useMatches } from "react-router-dom";

import type { BreadcrumbHandle } from "@/types/BreadCrumbTypes";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../ui/breadcrumb";

const MODULES: Record<string, { label: string; path: string }> = {
  assets: { label: "Assets", path: "/assets" },
  chat: { label: "Chat", path: "/chat" },
  clients: { label: "Clients", path: "/clients" },
  hr: { label: "HR", path: "/staff" },
  invoices: { label: "Invoices", path: "/invoices" },
  jobs: { label: "Jobs", path: "/jobs" },
  reports: { label: "Reports", path: "/reports" },
  rfqs: { label: "RFQs", path: "/rfqs" },
  staff: { label: "Staff", path: "/staff" },
  tasks: { label: "Tasks", path: "/tasks" },
  tickets: { label: "Tickets", path: "/tickets" },
  warehouse: { label: "Warehouse", path: "/warehouse" },
};

export default function RouterBreadCrumb() {
  const location = useLocation();
  const matches = useMatches();
  const segments = location.pathname.split("/").filter(Boolean);
  const module = segments[0] ? MODULES[segments[0].toLowerCase()] : undefined;
  const currentPath = location.pathname.replace(/\/+$/, "") || "/";
  const currentMatch = [...matches]
    .reverse()
    .find((match) => match.pathname.replace(/\/+$/, "") === currentPath);
  const handle = currentMatch?.handle as BreadcrumbHandle | undefined;
  const routeLabel = currentMatch && handle?.breadcrumb
    ? typeof handle.breadcrumb === "function"
      ? handle.breadcrumb(currentMatch)
      : handle.breadcrumb
    : segments.at(-1);
  const lastSegment = segments.at(-1);
  const isItemDetail =
    !!lastSegment &&
    Object.values(currentMatch?.params ?? {}).some(
      (param) => param === lastSegment,
    );
  const pageLabel = isItemDetail ? lastSegment : routeLabel;
  const showPageCrumb =
    segments.length > 0 &&
    (!module || (segments.length > 1 && pageLabel !== module.label));
  const crumbs = [
    { label: "Home", to: "/" },
    ...(module
      ? [{ label: module.label, to: module.path }]
      : segments.length > 0
        ? matches
            .filter((match) => match.pathname !== "/")
            .slice(0, -1)
            .map((match) => {
              const parentHandle = match.handle as
                | BreadcrumbHandle
                | undefined;
              return {
                label:
                  typeof parentHandle?.breadcrumb === "string"
                    ? parentHandle.breadcrumb
                    : match.pathname.split("/").filter(Boolean).at(-1) ?? "",
                to: match.pathname,
              };
            })
        : []),
    ...(pageLabel && showPageCrumb
      ? [{ label: pageLabel, to: undefined }]
      : []),
  ];

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <Fragment key={`${crumb.to ?? "current"}-${index}`}>
              <BreadcrumbItem>
                {crumb.to ? (
                  <BreadcrumbLink asChild>
                    <Link to={crumb.to}>{crumb.label}</Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
