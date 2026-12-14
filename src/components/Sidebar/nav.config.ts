import { JOB_TYPES } from "@/modules/Jobs/pages/job-types";
import { PERMISSIONS } from "@/constants/permissions";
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
  // FileSignatureIcon,
  FileQuestionIcon,
  Settings2Icon,
  WarehouseIcon,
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
        },
        {
          title: "Reports",
          icon: BarChart3Icon,
          permission: [
            PERMISSIONS.REPORTS_VIEW,
            PERMISSIONS.REPORT_DASHBOARD_VIEW,
            PERMISSIONS.REPORT_TEMPLATE_VIEW,
            PERMISSIONS.REPORT_SCHEDULE_VIEW,
          ],
          children: [
            {
              title: "Dashboard",
              url: "/reports/dashboard",
              permission: PERMISSIONS.REPORT_DASHBOARD_VIEW,
            },
            {
              title: "Summary",
              url: "/reports/summary/",
              permission: PERMISSIONS.REPORTS_VIEW,
            },
            {
              title: "Builder",
              url: "/reports/builder",
              permission: PERMISSIONS.REPORTS_CREATE,
            },
            {
              title: "Templates",
              url: "/reports/templates",
              permission: PERMISSIONS.REPORT_TEMPLATE_VIEW,
            },
            {
              title: "Scheduled",
              url: "/reports/scheduled",
              permission: PERMISSIONS.REPORT_SCHEDULE_VIEW,
            },
            {
              title: "View All",
              url: "/reports/",
              permission: PERMISSIONS.REPORTS_VIEW,
            },
            {
              title: "Create",
              url: "/reports/new",
              permission: PERMISSIONS.REPORTS_CREATE,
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
          permission: PERMISSIONS.JOBS_VIEW,
          children: [
            {
              title: "Summary",
              url: "/jobs/summary/",
              permission: PERMISSIONS.JOBS_VIEW,
            },
            {
              title: "View All",
              url: "/jobs/",
              permission: PERMISSIONS.JOBS_VIEW,
            },
            {
              title: "Create",
              permission: PERMISSIONS.JOBS_CREATE,
              children: JOB_TYPES.map((type) => ({
                title: type.label,
                url: `/jobs/new/${type.value}`,
                icon: type.icon,
                permission: PERMISSIONS.JOBS_CREATE,
              })),
            },
          ],
        },

        {
          title: "Tasks",
          icon: CheckSquareIcon,
          permission: PERMISSIONS.TASKS_VIEW,
          children: [
            {
              title: "Summary",
              url: "/tasks/summary/",
              permission: PERMISSIONS.TASKS_VIEW,
            },
            {
              title: "View All",
              url: "/tasks/",
              permission: PERMISSIONS.TASKS_VIEW,
            },
            {
              title: "Create",
              url: "/tasks/new",
              permission: PERMISSIONS.TASKS_CREATE,
            },
          ],
        },

        {
          title: "Todos",
          icon: ListTodoIcon,
          permission: PERMISSIONS.TODOS_VIEW,
          children: [
            {
              title: "My Todos",
              url: "/todos/",
              permission: PERMISSIONS.TODOS_VIEW,
            },
          ],
        },

        {
          title: "Tickets",
          icon: TicketIcon,
          permission: PERMISSIONS.TICKETS_VIEW,
          children: [
            {
              title: "Summary",
              url: "/tickets/summary/",
              permission: PERMISSIONS.TICKETS_VIEW,
            },
            {
              title: "View All",
              url: "/tickets/",
              permission: PERMISSIONS.TICKETS_VIEW,
            },
            {
              title: "Create",
              url: "/tickets/new",
              permission: PERMISSIONS.TICKETS_CREATE,
            },
          ],
        },

        {
          title: "Warehouse",
          icon: WarehouseIcon,
          permission: [
            PERMISSIONS.WAREHOUSE_VIEW,
            PERMISSIONS.WAREHOUSE_CREATE,
          ],
          children: [
            {
              title: "Overview",
              url: "/warehouse",
              permission: PERMISSIONS.WAREHOUSE_VIEW,
            },
            {
              title: "Reports",
              url: "/warehouse/reports",
              permission: PERMISSIONS.WAREHOUSE_VIEW,
            },
            {
              title: "Operations",
              permission: PERMISSIONS.WAREHOUSE_VIEW,
              children: [
                {
                  title: "Inventory",
                  url: "/warehouse/operations/inventory",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Batches",
                  url: "/warehouse/operations/batches",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Locations",
                  url: "/warehouse/operations/locations",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Location types",
                  url: "/warehouse/operations/location-types",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Products",
                  url: "/warehouse/operations/products",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Inbound shipments",
                  url: "/warehouse/operations/inbound",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Receiving lines",
                  url: "/warehouse/operations/receiving-lines",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Outbound orders",
                  url: "/warehouse/operations/outbound",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Order lines",
                  url: "/warehouse/operations/order-lines",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Picking tasks",
                  url: "/warehouse/operations/picking",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Stock movements",
                  url: "/warehouse/operations/movements",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Product categories",
                  url: "/warehouse/operations/categories",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
                {
                  title: "Transport companies",
                  url: "/warehouse/operations/transport",
                  permission: PERMISSIONS.WAREHOUSE_VIEW,
                },
              ],
            },
            {
              title: "Create warehouse",
              url: "/warehouse/new",
              permission: PERMISSIONS.WAREHOUSE_CREATE,
            },
          ],
        },
      ],
    },

    {
      groupName: "Finance & Sales",
      groupColour: "green",
      items: [
        // {
        //   title: "Quotations",
        //   icon: FileSignatureIcon,
        //   permission: PERMISSIONS.QUOTATIONS_VIEW,
        //   children: [
        //     {
        //       title: "Summary",
        //       url: "/quotations/summary/",
        //       permission: PERMISSIONS.QUOTATIONS_VIEW,
        //     },
        //     {
        //       title: "View All",
        //       url: "/quotations/",
        //       permission: PERMISSIONS.QUOTATIONS_VIEW,
        //     },
        //     {
        //       title: "Create",
        //       url: "/quotations/new",
        //       permission: PERMISSIONS.QUOTATIONS_VIEW,
        //     },
        //   ],
        // },

        {
          title: "RFQ",
          icon: FileQuestionIcon,
          permission: PERMISSIONS.RFQS_VIEW,
          children: [
            {
              title: "Summary",
              url: "/rfqs/summary/",
              permission: PERMISSIONS.RFQS_VIEW,
            },
            {
              title: "View All",
              url: "/rfqs/",
              permission: PERMISSIONS.RFQS_VIEW,
            },
            {
              title: "Create",
              url: "/rfqs/new",
              permission: PERMISSIONS.RFQS_CREATE,
            },
          ],
        },

        {
          title: "Invoices",
          icon: ReceiptIcon,
          permission: PERMISSIONS.INVOICES_VIEW,
          children: [
            {
              title: "Summary",
              url: "/invoices/summary/",
              permission: PERMISSIONS.INVOICES_VIEW,
            },
            {
              title: "Approvals",
              url: "/invoices/approvals",
              permission: PERMISSIONS.INVOICES_VIEW,
            },
            {
              title: "View All",
              url: "/invoices/",
              permission: PERMISSIONS.INVOICES_VIEW,
            },
            {
              title: "Create",
              url: "/invoices/new",
              permission: PERMISSIONS.INVOICES_CREATE,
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
          permission: PERMISSIONS.CLIENTS_VIEW,
          children: [
            {
              title: "Summary",
              url: "/clients/summary",
              permission: PERMISSIONS.CLIENTS_VIEW,
            },
            {
              title: "View All",
              url: "/clients/",
              permission: PERMISSIONS.CLIENTS_VIEW,
            },
            {
              title: "Create",
              url: "/clients/new",
              permission: PERMISSIONS.CLIENTS_CREATE,
            },
          ],
        },

        {
          title: "Staffs",
          icon: ContactIcon,
          permission: PERMISSIONS.STAFF_VIEW,
          children: [
            {
              title: "Summary",
              url: "/staff/summary/",
              permission: PERMISSIONS.STAFF_VIEW,
            },
            {
              title: "View All",
              url: "/staff/",
              permission: PERMISSIONS.STAFF_VIEW,
            },
            {
              title: "Leave Schedule",
              url: "/hr/leave-schedule",
              permission: PERMISSIONS.STAFF_VIEW,
            },
            {
              title: "Leave Approvals",
              url: "/hr/leave-approvals",
              permission: PERMISSIONS.STAFF_VIEW,
            },
            {
              title: "Birthdays",
              url: "/hr/birthdays",
              permission: PERMISSIONS.STAFF_VIEW,
            },
          ],
        },

        {
          title: "Assets",
          icon: BoxesIcon,
          permission: PERMISSIONS.ASSETS_VIEW,
          children: [
            {
              title: "Summary",
              url: "/assets/summary/",
              permission: PERMISSIONS.ASSETS_VIEW,
            },
            {
              title: "View All",
              url: "/assets/",
              permission: PERMISSIONS.ASSETS_VIEW,
            },
            {
              title: "Create",
              url: "/assets/new",
              permission: PERMISSIONS.ASSETS_CREATE,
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
          url: "/settings",
          icon: Settings2Icon,
        },
      ],
    },
  ],
};