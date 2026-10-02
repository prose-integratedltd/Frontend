import { ChevronRight } from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import {
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

import Icons from "../ui/icons";
import type { NavChild, NavItem } from "./types";
import { Link } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";

function NavSubItem({ child }: { child: NavChild }) {
  const { can } = usePermissions();

  if (child.permission && !can(child.permission)) {
    return null;
  }

  if (child.children) {
    return (
      <Collapsible className="group/collapsible">
        <SidebarMenuSubItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuSubButton>
              {child.title}
              <ChevronRight className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
            </SidebarMenuSubButton>
          </CollapsibleTrigger>

          <CollapsibleContent className="overflow-hidden text-ellipsis whitespace-nowrap">
            <SidebarMenuSub>
              {child.children.map((c) => (
                <NavSubItem key={c.title} child={c} />
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuSubItem>
      </Collapsible>
    );
  }

  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton asChild>
        <Link to={child.url!}>
          {child.icon && <child.icon className="mr-2 h-4 w-4" />}
          {child.title}
        </Link>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
}

export function NavCollapsible({
  item,
  groupColour,
}: {
  item: NavItem;
  groupColour: string;
}) {
  return (
    <Collapsible defaultOpen={false} className="group/collapsible">
      <CollapsibleTrigger asChild>
        <SidebarMenuButton tooltip={item.title}>
          <Icons
            icon={item.icon ?? null}
            className="!h-5 !w-5 shrink-0"
            color={groupColour}
          />

          <span>{item.title}</span>

          <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
        </SidebarMenuButton>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <SidebarMenuSub>
          {item.children?.map((child) => (
            <NavSubItem key={child.title} child={child} />
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  );
}
