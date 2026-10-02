import type { LucideIcon } from "lucide-react";
import type { PermissionRequirement } from "@/hooks/usePermissions";

export interface NavGroup {
  groupName: string;
  groupColour: string;
  items: NavItem[];
}
export interface NavChild {
  title: string;
  url?: string;
  icon?: LucideIcon;
  permission?: PermissionRequirement;
  children?: NavChild[];
}

export interface NavItem {
  title: string;
  icon?: LucideIcon;
  isActive?: boolean;
  permission?: PermissionRequirement;
  requires_dropdown: boolean;
  url: string|"#";
  children?: NavChild[];
}
