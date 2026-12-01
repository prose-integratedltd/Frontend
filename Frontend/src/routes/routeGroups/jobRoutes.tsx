import type { RouteObject } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import JobListPage from "@/modules/Jobs/pages/JobListPage";
import JobDetailsPage from "@/modules/Jobs/pages/detail/JobDetailPage";
import CreateJobPage from "@/modules/Jobs/pages/CreateJobPage";
import { JobSummaryPage } from "@/modules/Jobs/pages/JobSummaryPage";
import { breadcrumbWithParam, protectedPage } from "./protectedPage";

export const jobRoutes: RouteObject[] = [
  {
    path: "jobs",
    element: protectedPage(PERMISSIONS.JOBS_VIEW, <JobListPage />),
    handle: {
      breadcrumb: "Jobs",
    },
  },
  {
    path: "jobs/summary",
    element: protectedPage(PERMISSIONS.JOBS_VIEW, <JobSummaryPage />),
    handle: {
      breadcrumb: "Jobs",
    },
  },
  {
    path: "jobs/:jobId",
    element: protectedPage(PERMISSIONS.JOBS_VIEW, <JobDetailsPage />),
    handle: {
      breadcrumb: breadcrumbWithParam("Job", "jobId"),
    },
  },
  {
    path: "jobs/new/:jobType",
    element: protectedPage(PERMISSIONS.JOBS_CREATE, <CreateJobPage />),
    handle: {
      breadcrumb: "New Job",
    },
  },
];
