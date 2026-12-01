import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Paperclip, Pencil, X, MessageSquare } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import { ticketApi } from "../api/tickets.api";
import {
  type Ticket,
  type Priority,
  type Status,
  type UserSummary,
  TICKET_PRIORITY_MAP,
  TICKET_STATUS_MAP,
  TICKET_CATEGORY_MAP,
} from "@/modules/Tickets/types";
// ============================================================================
// Types
// ============================================================================

interface TicketDetailsDrawerProps {
  ticketId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FieldProps {
  label: string;
  value?: React.ReactNode;
}

type BadgeVariant = "default" | "secondary" | "outline" | "destructive";

// ============================================================================
// Utility & Formatting Helpers
// ============================================================================

const formatDate = (date?: string | null) => {
  if (!date) return "—";
  const parsed = new Date(date);
  return isNaN(parsed.getTime()) ? "—" : parsed.toLocaleDateString();
};

const formatDateTime = (date?: string | null) => {
  if (!date) return "—";
  const parsed = new Date(date);
  return isNaN(parsed.getTime()) ? "—" : parsed.toLocaleString();
};

const formatUserDisplayName = (user?: UserSummary | number | null) => {
  if (typeof user === "number") return "Unknown user";
  if (!user) return "Unassigned";
  if (user.full_name?.trim()) return user.full_name.trim();
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");
  return fullName || user.username || "Unknown user";
};

const getStatusVariant = (status?: Status): BadgeVariant => {
  switch (status) {
    case "resolved":
    case "closed":
      return "default";
    case "in_progress":
    case "open":
    case "reopened":
      return "secondary";
    case "pending":
      return "outline";
    default:
      return "secondary";
  }
};

const getPriorityVariant = (priority?: Priority): BadgeVariant => {
  switch (priority) {
    case "critical":
    case "high":
      return "destructive";
    case "medium":
      return "secondary";
    case "low":
      return "outline";
    default:
      return "outline";
  }
};

// ============================================================================
// UI Base Components
// ============================================================================

function Field({ label, value }: FieldProps) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div className="text-sm font-medium break-words text-foreground">
        {value ?? "—"}
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
        {title}
      </h3>
      {children}
    </section>
  );
}

function LoadingState() {
  return (
    <div className="space-y-6 p-6">
      <Skeleton className="h-8 w-56" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-px w-full" />
        </div>
      ))}
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

function ErrorState({ retry }: { retry: () => void }) {
  return (
    <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-4 p-6 text-center">
      <AlertCircle className="h-12 w-12 text-destructive" />
      <div className="space-y-1">
        <h3 className="font-semibold text-lg">Unable to load ticket</h3>
        <p className="text-sm text-muted-foreground">
          Something went wrong while fetching this ticket's details.
        </p>
      </div>
      <Button onClick={retry} variant="outline">
        Try Again
      </Button>
    </div>
  );
}

// ============================================================================
// Drawer Container Component
// ============================================================================

export function TicketDetailsDrawer({
  ticketId,
  open,
  onOpenChange,
}: TicketDetailsDrawerProps) {
  const navigate = useNavigate();

  const {
    data: ticket,
    isPending,
    isError,
    refetch,
  } = useQuery<Ticket>({
    queryKey: ["ticket", ticketId],
    queryFn: () => ticketApi.getById(ticketId!),
    enabled: open && !!ticketId,
  });

  const formattedCategory = useMemo(
    () =>
      ticket?.category
        ? (TICKET_CATEGORY_MAP[ticket.category] ?? ticket.category)
        : "—",
    [ticket?.category],
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        size="md"
        side="right"
        className="sm:max-w-4xl overflow-y-auto p-0"
      >
        {isPending && <LoadingState />}
        {isError && <ErrorState retry={refetch} />}

        {!isPending && !isError && ticket && (
          <div className="flex flex-col min-h-full">
            {/* Header */}
            <SheetHeader className="sticky top-0 z-10 border-b bg-background/95 px-6 py-5 backdrop-blur">
              <div className="flex items-start justify-between gap-4 pr-6">
                <div className="space-y-1">
                  <SheetTitle className="text-xl font-bold">
                    #{ticket.id}
                  </SheetTitle>
                  <SheetDescription className="text-sm text-muted-foreground line-clamp-2">
                    {ticket.title}
                  </SheetDescription>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={getPriorityVariant(ticket.priority)}>
                    {TICKET_PRIORITY_MAP[ticket.priority] ?? ticket.priority}
                  </Badge>
                  <Badge variant={getStatusVariant(ticket.status)}>
                    {TICKET_STATUS_MAP[ticket.status] ?? ticket.status}
                  </Badge>
                </div>
              </div>
            </SheetHeader>

            {/* Content Body */}
            <div className="flex-1 space-y-6 px-6 py-6">
              {/* Overview */}
              <Section title="Overview">
                <div className="grid grid-cols-2 gap-5">
                  <Field label="Ticket ID" value={`#${ticket.id}`} />
                  <Field label="Category" value={formattedCategory} />
                  <Field
                    label="Priority"
                    value={
                      <Badge variant={getPriorityVariant(ticket.priority)}>
                        {TICKET_PRIORITY_MAP[ticket.priority] ??
                          ticket.priority}
                      </Badge>
                    }
                  />
                  <Field
                    label="Status"
                    value={
                      <Badge variant={getStatusVariant(ticket.status)}>
                        {TICKET_STATUS_MAP[ticket.status] ?? ticket.status}
                      </Badge>
                    }
                  />
                  <Field label="Department" value={ticket.department} />
                  <Field
                    label="Assignment Type"
                    value={ticket.auto_assigned ? "Auto-Assigned" : "Manual"}
                  />
                </div>
              </Section>

              <Separator />

              {/* Assignment & People */}
              <Section title="Assignment & Contact">
                <div className="grid grid-cols-2 gap-5">
                  <Field
                    label="Created By"
                    value={formatUserDisplayName(ticket.created_by_info ?? ticket.created_by)}
                  />
                  <Field
                    label="Assigned To"
                    value={formatUserDisplayName(ticket.assigned_to_info ?? ticket.assigned_to)}
                  />
                  <Field
                    label="Requester Email"
                    value={ticket.created_by_info?.email}
                  />
                </div>
              </Section>

              <Separator />

              {/* Timeline & SLA */}
              <Section title="Timeline & SLA">
                <div className="grid grid-cols-2 gap-5">
                  <Field
                    label="Created At"
                    value={formatDateTime(ticket.created_at)}
                  />
                  <Field label="Due Date" value={formatDate(ticket.due_date)} />
                  <Field
                    label="Resolved At"
                    value={formatDateTime(ticket.resolved_at)}
                  />
                  <Field
                    label="Closed At"
                    value={formatDateTime(ticket.closed_at)}
                  />
                </div>
              </Section>

              <Separator />

              {/* Description */}
              <Section title="Description">
                <div className="rounded-md border bg-muted/30 p-4 text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                  {ticket.description || "No description provided."}
                </div>
              </Section>

              {/* Resolution Notes */}
              {ticket.resolution_notes && (
                <>
                  <Separator />
                  <Section title="Resolution Notes">
                    <div className="rounded-md border border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                      {ticket.resolution_notes}
                    </div>
                  </Section>
                </>
              )}

              {/* Attachments */}
              {ticket.attachments && ticket.attachments.length > 0 && (
                <>
                  <Separator />
                  <Section title="Attachments">
                    <div className="flex flex-wrap gap-2">
                      {ticket.attachments.map((att) => (
                        <Button
                          key={att.id}
                          variant="outline"
                          size="sm"
                          asChild
                          className="gap-2"
                        >
                          <a
                            href={att.file}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Paperclip className="h-4 w-4" />
                            <span>
                              {att.filename || `Attachment #${att.id}`}
                            </span>
                          </a>
                        </Button>
                      ))}
                    </div>
                  </Section>
                </>
              )}

              <Separator />

              {/* System Information */}
              <Section title="System Information">
                <div className="grid grid-cols-2 gap-5">
                  <Field
                    label="Created"
                    value={formatDateTime(ticket.created_at)}
                  />
                  <Field
                    label="Last Updated"
                    value={formatDateTime(ticket.updated_at)}
                  />
                </div>
              </Section>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 mt-auto border-t bg-background/95 px-6 py-4 backdrop-blur">
              <div className="flex items-center justify-between gap-4">
                <Button
                  variant="ghost"
                  onClick={() => onOpenChange(false)}
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  <span>Close</span>
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      onOpenChange(false);
                      navigate(`/tickets/${ticket.id}?tab=history`);
                    }}
                    className="gap-2"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>View Activity</span>
                  </Button>

                  <Button
                    onClick={() => {
                      onOpenChange(false);
                      navigate(`/tickets/${ticket.id}`);
                    }}
                    className="gap-2"
                  >
                    <Pencil className="h-4 w-4" />
                    <span>Edit Ticket</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
