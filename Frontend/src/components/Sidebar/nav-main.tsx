"use client";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import Icons from "../ui/icons";
import { Link } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import type { NavGroup, NavItem } from "./types";
import { NavItemDropdown } from "./nav-item-dropdown";
import { NavCollapsible } from "./nav-collapsible";

export function NavExpandableItem(props: {
  item: NavItem;
  groupColour: string;
}) {
  const { state } = useSidebar();

  if (state === "collapsed") {
    return <NavItemDropdown {...props} />;
  }

  return <NavCollapsible {...props} />;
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

            <SidebarMenu className="flex flex-col gap-1 px-2 ">
              {visibleItems.map((item) => (
                <SidebarMenuItem
                  key={item.title}
                  className="justify-start group-data-[collapsible=icon]:justify-center"
                >
                  {item.children ? (
                    <NavExpandableItem
                      item={item}
                      groupColour={group.groupColour}
                    />
                  ) : (
                    <SidebarMenuButton tooltip={item.title} asChild>
                      <Link to={item.url}>
                        <Icons
                          icon={item.icon ?? null}
                          color={group.groupColour}
                          className="!h-5 !w-5"
                        />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        );
      })}
    </div>
  );
}
