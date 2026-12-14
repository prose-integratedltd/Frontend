import type { RouteObject } from "react-router-dom";
import Account from "@/pages/Account";
import NotificationsPage from "@/pages/NotificationsPage";
import Settings from "@/pages/Settings";
import ChatPage from "@/modules/Chat/pages/ChatPage";
import MeetingsPage from "@/modules/Meetings/pages/MeetingsPage";
import { PERMISSIONS } from "@/constants/permissions";
import { protectedPage } from "./protectedPage";
import HomePage from "../HomePage";
import StaffListPage from "@/modules/HR/pages/StaffListPage";
import StaffSummaryPage from "@/modules/HR/pages/StaffSummaryPage";
import LeaveSchedulePage from "@/modules/HR/pages/LeaveSchedulePage";
import LeaveApprovalsPage from "@/modules/HR/pages/LeaveApprovalsPage";
import BirthdayPage from "@/modules/HR/pages/BirthdayPage";

export const generalRoutes: RouteObject[] = [
  {
    index: true,
    element: <HomePage />,
  },
  {
    path: "notifications",
    element: <NotificationsPage />,
  },
  {
    path: "chat",
    element: <ChatPage />,
    handle: { breadcrumb: "Chat" },
  },
  {
    path: "meetings",
    element: <MeetingsPage />,
    handle: { breadcrumb: "Meetings" },
  },
  {
    path: "meetings/:id",
    element: <MeetingsPage />,
    handle: { breadcrumb: "Meetings" },
  },
  {
    path: "account",
    element: <Account />,
    handle: { breadcrumb: "My Performance" },
  },
  {
    path: "staff",
    element: protectedPage(PERMISSIONS.STAFF_VIEW, <StaffListPage />),
    handle: { breadcrumb: "Staff" },
  },
  {
    path: "staff/summary",
    element: protectedPage(PERMISSIONS.STAFF_VIEW, <StaffSummaryPage />),
    handle: { breadcrumb: "Staff Summary" },
  },
  {
    path: "staff/:staffId/performance",
    element: protectedPage(PERMISSIONS.STAFF_VIEW, <Account />),
    handle: { breadcrumb: "Staff Performance" },
  },
  {
    path: "hr/leave-schedule",
    element: protectedPage(PERMISSIONS.STAFF_VIEW, <LeaveSchedulePage />),
    handle: { breadcrumb: "Leave Schedule" },
  },
  {
    path: "hr/leave-approvals",
    element: protectedPage(PERMISSIONS.STAFF_VIEW, <LeaveApprovalsPage />),
    handle: { breadcrumb: "Leave Approvals" },
  },
  {
    path: "hr/birthdays",
    element: protectedPage(PERMISSIONS.STAFF_VIEW, <BirthdayPage />),
    handle: { breadcrumb: "Birthdays" },
  },
  {
    path: "settings",
    element: <Settings />,
    handle: { breadcrumb: "Settings" },
  },
];
