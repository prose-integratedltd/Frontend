"use client";

import { NavMain } from "@/components/Sidebar/nav-main";
import { NavUser } from "@/components/Sidebar/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { data } from "../Sidebar/nav.config";
import { useAppSelector } from "@/store/hooks";
import logo from "@/assets/logo.png";
import logoIcon from "@/assets/logoIcon.png";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useAppSelector((state) => state.auth.user);
  const { state } = useSidebar();
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="p-4 border-b">
        {state === "expanded" ? (
          <img src={logo} alt="ProseIntegratedLtd-logo" />
        ) : (
          <img
            src={logoIcon}
            alt="ProseIntegratedltd-logo-icon"
          />
        )}
      </SidebarHeader>

      <SidebarContent className="flex flex-col flex-1">
        <NavMain groups={data.navGroups} />
      </SidebarContent>

      <SidebarFooter className="border-t">
        {user && <NavUser user={user} />}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
