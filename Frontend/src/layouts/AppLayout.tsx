import { AppSidebar } from "@/components/Layouts/AppSidebar"
import RouterBreadCrumb from "@/components/Layouts/RouterBreadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Outlet } from "react-router-dom"

export default function AppLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <RouterBreadCrumb />
          </div>
        </header>
        {/* This is where the main page contents render in the outlet using react router */}
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  )
}
