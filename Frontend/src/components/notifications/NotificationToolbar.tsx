import { Search, RefreshCw, CheckCheck } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { cn } from "@/lib/utils";
import type {
  NotificationFilter,
  NotificationSort,
} from "@/features/notifications/types";
interface NotificationToolbarProps {
  search: string;
  filter: NotificationFilter;
  sort: NotificationSort;

  loading?: boolean;

  onSearchChange(value: string): void;
  onFilterChange(value: NotificationFilter): void;
  onSortChange(value: NotificationSort): void;

  onRefresh(): void;
  onMarkAllRead(): void;

  className?: string;
}

export function NotificationToolbar({
  search,
  filter,
  sort,
  loading = false,
  onSearchChange,
  onFilterChange,
  onSortChange,
  onRefresh,
  onMarkAllRead,
  className,
}: NotificationToolbarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b bg-background p-4",
        className,
      )}
    >
      {/* Search */}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          value={search}
          placeholder="Search notifications..."
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Controls */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Select
            value={filter}
            onValueChange={(value) =>
              onFilterChange(value as NotificationFilter)
            }
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">All Notifications</SelectItem>

              <SelectItem value="unread">Unread</SelectItem>

              <SelectItem value="read">Read</SelectItem>

              <SelectItem value="jobs">Jobs</SelectItem>

              <SelectItem value="invoices">Invoices</SelectItem>

              <SelectItem value="system">System</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sort}
            onValueChange={(value) => onSortChange(value as NotificationSort)}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>

              <SelectItem value="oldest">Oldest First</SelectItem>

              <SelectItem value="priority">Priority</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={onRefresh}
          >
            <RefreshCw
              className={cn("mr-2 size-4", loading && "animate-spin")}
            />
            Refresh
          </Button>

          <Button variant="default" size="sm" onClick={onMarkAllRead}>
            <CheckCheck className="mr-2 size-4" />
            Mark All Read
          </Button>
        </div>
      </div>
    </div>
  );
}
