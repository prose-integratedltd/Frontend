import type { RouteObject } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import TaskListPage from "@/modules/Tasks/pages/TaskListPage";
import TaskSummaryPage from "@/modules/Tasks/pages/TaskSummaryPage";
import TaskDetailPage from "@/modules/Tasks/pages/TaskDetailPage";
import TaskCreatePage from "@/modules/Tasks/pages/TaskCreatePage";
import TaskEditPage from "@/modules/Tasks/pages/TaskEditPage";
import { breadcrumbWithParam, protectedPage } from "./protectedPage";

export const taskRoutes: RouteObject[] = [
  {
    path: "tasks",
    element: protectedPage(PERMISSIONS.TASKS_VIEW, <TaskListPage />),
    handle: {
      breadcrumb: "Tasks",
    },
  },
  {
    path: "tasks/summary",
    element: protectedPage(PERMISSIONS.TASKS_VIEW, <TaskSummaryPage />),
    handle: {
      breadcrumb: "Task Summary",
    },
  },
  {
    path: "tasks/new",
    element: protectedPage(PERMISSIONS.TASKS_CREATE, <TaskCreatePage />),
    handle: {
      breadcrumb: "Create Task",
    },
  },
  {
    path: "tasks/:taskId",
    element: protectedPage(PERMISSIONS.TASKS_VIEW, <TaskDetailPage />),
    handle: {
      breadcrumb: breadcrumbWithParam("Task", "taskId"),
    },
  },
  {
    path: "tasks/:taskId/edit",
    element: protectedPage(PERMISSIONS.TASKS_EDIT, <TaskEditPage />),
    handle: {
      breadcrumb: "Edit Task",
    },
  },
];
