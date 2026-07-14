import type { ReactNode } from "react";

interface DataTableToolbarProps {
  /**
   * Filter controls (e.g., Search Input, Dropdown Selectors, Date Range Picker)
   */
  left?: ReactNode;

  /**
   * Actions (e.g., Create Button, Import/Export Actions, Column Visibility Selectors)
   */
  right?: ReactNode;
}

export function DataTableToolbar({ left, right }: DataTableToolbarProps) {
  if (!left && !right) return null;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between py-4">
      {/* Left-aligned parameters (filters & searching) */}
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {left}
      </div>

      {/* Right-aligned parameters (creation workflows, bulk tasks, exports) */}
      <div className="flex items-center gap-2">
        {right}
      </div>
    </div>
  );
}