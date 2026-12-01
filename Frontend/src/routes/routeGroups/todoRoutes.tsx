import type { RouteObject } from "react-router-dom";
import { PERMISSIONS } from "@/constants/permissions";
import TodoListPage from "@/modules/Todo/pages/TodoListPage";
import { protectedPage } from "./protectedPage";

export const todoRoutes: RouteObject[] = [
  {
    path: "todos",
    element: protectedPage(PERMISSIONS.TODOS_VIEW, <TodoListPage />),
    handle: {
      breadcrumb: "My Todos",
    },
  },
];
