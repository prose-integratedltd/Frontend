import { JOB_TYPES } from "@/modules/Jobs/pages/job-types";
import {
  LayoutDashboardIcon,
  BriefcaseIcon,
  BarChart3Icon,
  ReceiptIcon,
  UsersIcon,
  ListTodoIcon,
  CheckSquareIcon,
  TicketIcon,
  BoxesIcon,
  ContactIcon,
  FileSignatureIcon,
  FileQuestionIcon,
  Settings2Icon,
} from "lucide-react";


export const data = {
  navGroups: [
    {
      groupName: "Overview",
      groupColour: "purple",
      items: [
        {
          title: "Dashboard",
          url: "/",
          icon: LayoutDashboardIcon,
          permission: "view",
        },
        {
          title: "Reports",
          icon: BarChart3Icon,
          permission: "reports.view_report",
          children: [
            {
              title: "Dashboard",
              url: "/reports/dashboard",
            },
            {
              title: "Summary",
              url: "/reports/summary/",
            },
            {
              title: "Builder",
              url: "/reports/builder",
            },
            {
              title: "Templates",
              url: "/reports/templates",
            },
            {
              title: "Scheduled",
              url: "/reports/scheduled",
            },
            {
              title: "View All",
              url: "/reports/",
            },
            {
              title: "Create",
              url: "/reports/new",
            },
          ],
        },
      ],
    },

    {
      groupName: "Operations",
      groupColour: "blue",
      items: [
        {
          title: "Jobs",
          icon: BriefcaseIcon,
          permission: "jobs.view_job",
          children: [
            {
              title: "Summary",
              url: "/jobs/summary/",
            },
            {
              title: "View All",
              url: "/jobs/",
            },
            {
              title: "Create",
              children: JOB_TYPES.map((type) => ({
                title: type.label,
                url: `/jobs/new/${type.value}`,
                icon: type.icon,
              })),
            },
          ],
        },

        {
          title: "Tasks",
          icon: CheckSquareIcon,
          permission: "tasks.view_task",
          children: [
            {
              title: "Summary",
              url: "/tasks/summary/",
            },
            {
              title: "View All",
              url: "/tasks/",
            },
            {
              title: "Create",
              url: "/tasks/new",
            },
          ],
        },

        {
          title: "Todos",
          icon: ListTodoIcon,
          permission: "todos.view_task",
          children: [
            {
              title: "Summary",
              url: "/todos/summary/",
            },
            {
              title: "View All",
              url: "/todos/",
            },
            {
              title: "Create",
              url: "/todos/new",
            },
          ],
        },

        {
          title: "Tickets",
          icon: TicketIcon,
          permission: "tickets.view_ticket",
          children: [
            {
              title: "Summary",
              url: "/tickets/summary/",
            },
            {
              title: "View All",
              url: "/tickets/",
            },
            {
              title: "Create",
              url: "/tickets/new",
            },
          ],
        },
      ],
    },

    {
      groupName: "Finance & Sales",
      groupColour: "green",
      items: [
        {
          title: "Quotations",
          icon: FileSignatureIcon,
          permission: "quotations.view_quotation",
          children: [
            {
              title: "Summary",
              url: "/quotations/summary/",
            },
            {
              title: "View All",
              url: "/quotations/",
            },
            {
              title: "Create",
              url: "/quotations/new",
            },
          ],
        },

        {
          title: "RFQ",
          icon: FileQuestionIcon,
          permission: "rfqs.view_rfq",
          children: [
            {
              title: "Summary",
              url: "/rfqs/summary/",
            },
            {
              title: "View All",
              url: "/rfqs/",
            },
            {
              title: "Create",
              url: "/rfqs/new",
            },
          ],
        },

        {
          title: "Invoices",
          icon: ReceiptIcon,
          permission: "invoices.view_invoice",
          children: [
            {
              title: "Summary",
              url: "/invoices/summary/",
            },
            {
              title: "View All",
              url: "/invoices/",
            },
            {
              title: "Create",
              url: "/invoices/new",
            },
          ],
        },
      ],
    },

    {
      groupName: "People & Assets",
      groupColour: "black",
      items: [
        {
          title: "Clients",
          icon: UsersIcon,
          permission: "clients.view_client",
          children: [
            {
              title: "Summary",
              url: "/clients/summary/",
            },
            {
              title: "View All",
              url: "/clients/",
            },
            {
              title: "Create",
              url: "/clients/new",
            },
          ],
        },

        {
          title: "Staffs",
          icon: ContactIcon,
          permission: "staffs.view_staff",
          children: [
            {
              title: "Summary",
              url: "/staff/summary/",
            },
            {
              title: "View All",
              url: "/staff/",
            },
            {
              title: "Create",
              url: "/staff/new",
            },
          ],
        },

        {
          title: "Assets",
          icon: BoxesIcon,
          permission: "assets.view_asset",
          children: [
            {
              title: "Summary",
              url: "/assets/summary/",
            },
            {
              title: "View All",
              url: "/assets/",
            },
            {
              title: "Create",
              url: "/assets/new",
            },
          ],
        },
      ],
    },

    {
      groupName: "System",
      groupColour: "red",
      items: [
        {
          title: "Settings",
          url: "/settings/",
          icon: Settings2Icon,
        },
      ],
    },
  ],
};