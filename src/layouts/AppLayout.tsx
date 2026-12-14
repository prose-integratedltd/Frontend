import { AppSidebar } from "@/components/Layouts/AppSidebar";
import RouterBreadCrumb from "@/components/Layouts/RouterBreadcrumb";
import { NotificationMenu } from "@/components/notifications/NotificationMenu";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Video, MessageCircle } from "lucide-react";
import { useNavigate, Outlet } from "react-router-dom";

export default function AppLayout() {
  const navigate = useNavigate();

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="app-layout-background">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <RouterBreadCrumb />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <NotificationMenu />
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 rounded-lg border-border"
                    aria-label="Open meetings"
                    onClick={() => navigate("/meetings")}
                  >
                    <Video className="h-3.5 w-3.5" />
                    <span className="sr-only">Open meetings</span>
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-lg text-xs">
                Meetings
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 rounded-lg border-border"
                    aria-label="Open chat"
                    onClick={() => navigate("/chat")}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span className="sr-only">Open chat</span>
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-lg text-xs">
                Chat
              </TooltipContent>
            </Tooltip>
          </div>
        </header>
        <main style={{ marginLeft: "1rem", marginRight: "1rem" }}>
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
