"use client"

import { NavMain } from "@/components/Sidebar/nav-main"
import { NavUser } from "@/components/Sidebar/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { data } from "../Sidebar/nav-info"
import { useAppSelector } from "@/store/hooks"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useAppSelector(state => state.auth.user)
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="p-4 border-b">
        <span>Icon can go here</span>
      </SidebarHeader>
      
      <SidebarContent className="flex flex-col flex-1 overflow-hidden">
        <NavMain groups={data.navGroups} />
      </SidebarContent>
      
      <SidebarFooter className="border-t">
       {user && <NavUser user={user} />}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}