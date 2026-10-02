import { Link } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import Icons from "../ui/icons";
import type { NavChild, NavItem } from "./types";
import { usePermissions } from "@/hooks/usePermissions";

function DropdownChild({ child }: { child: NavChild }) {
  const { can } = usePermissions();

  if (child.permission && !can(child.permission)) {
    return null;
  }

  if (child.children) {
    return (
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>{child.title}</DropdownMenuSubTrigger>

        <DropdownMenuSubContent>
          {child.children.map((c) => (
            <DropdownChild key={c.title} child={c} />
          ))}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    );
  }

  return (
    <DropdownMenuItem asChild>
      <Link to={child.url!}>
        {child.icon && <child.icon className="mr-2 h-4 w-4" />}
        {child.title}
      </Link>
    </DropdownMenuItem>
  );
}

export function NavItemDropdown({
  item,
  groupColour,
}: {
  item: NavItem;
  groupColour: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton tooltip={item.title}>
          <Icons
            icon={item.icon ?? null}
            className="!h-5 !w-5 shrink-0"
            color={groupColour}
          />
          <span className="font-medium text-sm">{item.title}</span>
        </SidebarMenuButton>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" side="right">
        {item.children?.map((child) => (
          <DropdownChild key={child.title} child={child} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
