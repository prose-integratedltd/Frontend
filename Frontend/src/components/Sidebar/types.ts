import type { LucideIcon } from "lucide-react";

export interface NavGroup {
  groupName: string;
  groupColour: string;
  items: NavItem[];
}
export interface NavChild {
  title: string;
  url?: string;
  icon?: LucideIcon;
  children?: NavChild[];
}

export interface NavItem {
  title: string;
  icon?: LucideIcon;
  isActive?: boolean;
  permission?: string;
  requires_dropdown: boolean;
  url: string|"#";
  children?: NavChild[];
}
