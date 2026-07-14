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
    Settings2Icon 
} from "lucide-react"

export const data = {
    // Grouped layout perfect for an ERP structure
    navGroups: [
        {
            groupName: "Overview",
            groupColour:"purple",
            items: [
                {
                    title: "Dashboard",
                    url: "/",
                    icon: LayoutDashboardIcon,
                    permission:"view"
                },
                {
                    title: "Reports",
                    url: "/reports/",
                    icon: BarChart3Icon,
                    permission:"reports.view_report"
                },
            ]
        },
        {
            groupName: "Operations",
            groupColour:"blue",
            items: [
                {
                    title: "Jobs",
                    url: "/jobs/",
                    icon: BriefcaseIcon,
                    permission:"jobs.view_job"
                },
                {
                    title: "Tasks",
                    url: "/tasks/",
                    icon: CheckSquareIcon,
                    permission:"tasks.view_task"
                },
                {
                    title: "Todos",
                    url: "/todos/",
                    icon: ListTodoIcon,
                    permission:"todos.view_task"
                },
                {
                    title: "Tickets",
                    url: "/tickets/",
                    icon: TicketIcon,
                    permission:"tickets.view_ticket"
                },
            ]
        },
        {
            groupName: "Finance & Sales",
            groupColour:"green",
            items: [
                {
                    title: "Quotations",
                    url: "/quotations/",
                    icon: FileSignatureIcon,
                    permission:"quotations.view_quotation"
                },
                {
                    title: "RFQ",
                    url: "/rfq/",
                    icon: FileQuestionIcon,
                    permission: "rfqs.view_rfq"
                },
                {
                    title: "Invoices",
                    url: "/invoices/",
                    icon: ReceiptIcon,
                    permission:"invoices.view_invoice"
                },
            ]
        },
        {
            groupName: "People & Assets",
            groupColour:"black",
            items: [
                {
                    title: "Clients",
                    url: "/clients/",
                    icon: UsersIcon,
                    permission:"clients.view_client"
                },
                {
                    title: "Staffs",
                    url: "/staff/",
                    icon: ContactIcon,
                    permission:"staffs.view_staff"
                },
                {
                    title: "Assets",
                    url: "/assets/",
                    icon: BoxesIcon,
                    permission:"assets.view_asset"
                },
            ]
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
            ]
        }
    ]
}