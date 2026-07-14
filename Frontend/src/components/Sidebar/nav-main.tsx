"use client";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Icons from "../ui/icons";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";

interface NavItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  isActive?: boolean;
  permission: string;
}

interface NavGroup {
  groupName: string;
  groupColour: string;
  items: NavItem[];
}

export function NavMain({ groups }: { groups: NavGroup[] }) {
  const { hasPermission } = usePermissions();
  return (
    <div className="h-full flex flex-col justify-between py-2 overflow">
      {groups.map((group) => {
        const visibleItems = group.items.filter(
          (item) => !item.permission || hasPermission(item.permission),
        );

        // Don't render empty groups
        if (visibleItems.length === 0) return null;

        return (
          <SidebarGroup key={group.groupName} className="p-0 flex flex-col">
            <SidebarGroupLabel className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
              {group.groupName}
            </SidebarGroupLabel>

            <SidebarMenu className="flex flex-col gap-1 px-2">
              {visibleItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton tooltip={item.title} asChild>
                    <Link
                      to={item.url}
                      className="w-full flex items-center gap-3 py-2"
                    >
                      <Icons
                        icon={item.icon ?? null}
                        className="!h-5 !w-5 shrink-0"
                        color={group.groupColour}
                      />
                      <span className="font-medium text-sm">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        );
      })}
    </div>
  );
}
