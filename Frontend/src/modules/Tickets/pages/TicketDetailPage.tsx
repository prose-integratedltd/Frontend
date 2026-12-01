import { useEffect, useMemo, useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, History, MessageSquare, UserRound } from "lucide-react";
import { useBlocker, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { DirtyProvider, useDirtyRegistry } from "@/hooks/dirty-registry";
import { ticketApi } from "../api/tickets.api";
import { editTicketFormConfig } from "../forms/ticketFormConfig";
import {
  TICKET_CATEGORY_MAP,
  TICKET_PRIORITY_MAP,
  TICKET_STATUS_MAP,
  type Ticket,
  type TicketActivity,
  type TicketComment,
  type UserSummary,
} from "../types";

const TAB_LABELS = {
  overview: "Overview",
  comments: "Comments",
  history: "History",
};

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function formatDateTimeInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function formatUser(user?: UserSummary | number | null) {
  if (typeof user === "number") return "Unknown user";
  if (!user) return "Unassigned";
  return (
    user.full_name?.trim() ||
    [user.first_name, user.last_name].filter(Boolean).join(" ") ||
    user.username ||
    "Unknown user"
  );
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Please try again.";
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <div className="break-words text-sm font-medium">{value ?? "—"}</div>
    </div>
  );
}

function TicketOverviewSummary({ ticket }: { ticket: Ticket }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Ticket information</CardTitle></CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Category" value={TICKET_CATEGORY_MAP[ticket.category] ?? ticket.category} />
          <Field label="Status" value={TICKET_STATUS_MAP[ticket.status] ?? ticket.status} />
          <Field label="Priority" value={TICKET_PRIORITY_MAP[ticket.priority] ?? ticket.priority} />
          <Field label="Department" value={ticket.department} />
          <Field label="Created by" value={formatUser(ticket.created_by_info ?? ticket.created_by)} />
          <Field label="Assigned to" value={formatUser(ticket.assigned_to_info ?? ticket.assigned_to)} />
          <Field label="Created" value={formatDate(ticket.created_at)} />
          <Field label="Last updated" value={formatDate(ticket.updated_at)} />
          <Field label="Due date" value={formatDate(ticket.due_date)} />
          <Field label="Resolved" value={formatDate(ticket.resolved_at)} />
          <Field label="Closed" value={formatDate(ticket.closed_at)} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Description</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{ticket.description || "No description provided."}</p>
          {ticket.resolution_notes && (
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Resolution notes</p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{ticket.resolution_notes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TicketAssignmentCard({ ticket }: { ticket: Ticket }) {
  const queryClient = useQueryClient();
  const [assignedTo, setAssignedTo] = useState(String(ticket.assigned_to ?? ""));
  const assignmentOptions = ticket.assignment_options;
  const assignmentMutation = useMutation({
    mutationFn: () => ticketApi.assign(ticket.id, assignedTo ? Number(assignedTo) : null),
    onSuccess: async (updatedTicket) => {
      setAssignedTo(String(updatedTicket.assigned_to ?? ""));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["tickets-list"] }),
        queryClient.invalidateQueries({ queryKey: ["tickets", String(ticket.id)] }),
        queryClient.invalidateQueries({ queryKey: ["tickets", ticket.id, "history"] }),
      ]);
      toast.success("Ticket assignment updated.");
    },
    onError: (error) => toast.error("Could not update ticket assignment.", {
      description: getErrorMessage(error),
    }),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><UserRound className="h-5 w-5" />Assignment</CardTitle>
        <CardDescription>
          {ticket.assigned_to_info || ticket.assigned_to
            ? `Currently assigned to ${formatUser(ticket.assigned_to_info ?? ticket.assigned_to)}.`
            : "This ticket has not been assigned."}
          {ticket.auto_assigned ? " This ticket was automatically assigned." : ""}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {assignmentOptions?.can_assign ? (
          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              assignmentMutation.mutate();
            }}
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="ticket-assignee">Assignee</Label>
              <select
                id="ticket-assignee"
                className="min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={assignedTo}
                onChange={(event) => setAssignedTo(event.target.value)}
              >
                <option value="">Unassigned</option>
                {ticket.assigned_to != null &&
                  !assignmentOptions.assignees.some((user) => user.id === ticket.assigned_to) && (
                    <option value={ticket.assigned_to} disabled>
                      {formatUser(ticket.assigned_to_info ?? ticket.assigned_to)} (current assignment)
                    </option>
                  )}
                {assignmentOptions.assignees.map((user) => (
                  <option key={user.id} value={user.id}>{formatUser(user)}</option>
                ))}
              </select>
              {!assignmentOptions.assignees.length && (
                <p className="text-xs text-muted-foreground">No active IT assignees available.</p>
              )}
            </div>
            <Button type="submit" disabled={assignmentMutation.isPending || assignedTo === String(ticket.assigned_to ?? "")}>
              {assignmentMutation.isPending ? "Saving..." : "Update assignment"}
            </Button>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">
            {formatUser(ticket.assigned_to_info ?? ticket.assigned_to)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function TicketOverviewTab({ ticket }: { ticket: Ticket }) {
  const queryClient = useQueryClient();
  const { setTabDirty } = useDirtyRegistry();
  const config = useMemo(() => ({
    ...editTicketFormConfig(),
    title: "Ticket overview",
  }), []);
  const initialData = useMemo(() => ({
    title: ticket.title,
    description: ticket.description,
    category: ticket.category,
    status: ticket.status,
    priority: ticket.priority,
    due_date: formatDateTimeInput(ticket.due_date),
    department: ticket.department ?? "",
    resolution_notes: ticket.resolution_notes ?? "",
  }), [ticket]);

  useEffect(() => () => setTabDirty("overview", false), [setTabDirty]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pt-4">
      <Permission permission={PERMISSIONS.TICKETS_EDIT} fallback={<TicketOverviewSummary ticket={ticket} />}>
        <DynamicForm
          config={config}
          initialData={initialData}
          submitEndpoint={`/tickets/${ticket.id}/`}
          submitMethod="PATCH"
          queryKey={["tickets", String(ticket.id)]}
          onDirtyChange={(dirty) => setTabDirty("overview", dirty)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ["tickets-list"] });
            queryClient.invalidateQueries({ queryKey: ["tickets", ticket.id, "history"] });
          }}
          hideSubmitWhenClean
        />
      </Permission>
      <TicketAssignmentCard ticket={ticket} />
    </div>
  );
}

function getNextPageNumber(next: string | null) {
  if (!next) return undefined;
  const page = new URL(next, window.location.origin).searchParams.get("page");
  return page ? Number(page) : undefined;
}

function TicketCommentsTab({ ticketId }: { ticketId: number }) {
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const commentsQuery = useInfiniteQuery({
    queryKey: ["tickets", ticketId, "comments"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => ticketApi.listComments(ticketId, pageParam),
    getNextPageParam: (lastPage) => getNextPageNumber(lastPage.next),
  });
  const commentMutation = useMutation({
    mutationFn: () => ticketApi.addComment({
      ticket: ticketId,
      comment: commentText.trim(),
      is_internal: isInternal,
    }),
    onSuccess: async () => {
      setCommentText("");
      setIsInternal(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["tickets", ticketId, "comments"] }),
        queryClient.invalidateQueries({ queryKey: ["tickets", ticketId, "history"] }),
      ]);
      toast.success("Comment added.");
    },
    onError: (error) => toast.error("Could not add comment.", {
      description: getErrorMessage(error),
    }),
  });
  const comments = commentsQuery.data?.pages.flatMap((page) => page.results) ?? [];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pt-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MessageSquare className="h-5 w-5" />Comments ({commentsQuery.data?.pages[0]?.count ?? 0})</CardTitle>
          <CardDescription>Share an update or add an internal note to this ticket.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (commentText.trim()) commentMutation.mutate();
            }}
          >
            <Textarea
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Add your comment here..."
              rows={4}
              required
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Checkbox id="ticket-internal-note" checked={isInternal} onCheckedChange={(checked) => setIsInternal(checked === true)} />
                <Label htmlFor="ticket-internal-note">Internal Note (not visible to customer)</Label>
              </div>
              <Button type="submit" disabled={!commentText.trim() || commentMutation.isPending}>
                {commentMutation.isPending ? "Adding..." : "Add Comment"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Discussion</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {commentsQuery.isLoading ? (
            <div className="space-y-3"><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></div>
          ) : commentsQuery.isError && !commentsQuery.data ? (
            <div className="space-y-3">
              <p className="text-sm text-destructive">Unable to load comments.</p>
              <Button variant="outline" onClick={() => commentsQuery.refetch()}>Try again</Button>
            </div>
          ) : comments.length ? (
            comments.map((comment: TicketComment) => {
              const authorName = formatUser(comment.user_info ?? comment.user);
              return (
              <article key={comment.id} className={`rounded-lg border p-4 ${comment.is_internal ? "border-yellow-500/30 bg-yellow-50/60 dark:bg-yellow-950/20" : "bg-muted/30"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                      {authorName.slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{authorName}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(comment.created_at)}</p>
                    </div>
                  </div>
                  {comment.is_internal && <Badge variant="outline">Internal</Badge>}
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{comment.comment}</p>
              </article>
              );
            })
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">No comments yet. Be the first to comment!</p>
          )}
          {commentsQuery.hasNextPage && (
            <div className="text-center">
              <Button variant="outline" onClick={() => commentsQuery.fetchNextPage()} disabled={commentsQuery.isFetchingNextPage}>
                {commentsQuery.isFetchingNextPage
                  ? "Loading..."
                  : commentsQuery.isFetchNextPageError
                    ? "Retry loading older comments"
                    : "Load older comments"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ActivityList({ activities, emptyText }: { activities: TicketActivity[]; emptyText: string }) {
  if (!activities.length) {
    return <p className="py-5 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }
  return (
    <div className="space-y-4">
      {activities.map((activity) => {
        const authorName = formatUser(activity.user_info ?? activity.user);
        return (
        <div key={activity.id} className="flex gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
            <History className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm">
              <span className="font-medium">{authorName}</span>{" "}
              <span className="text-muted-foreground">{activity.description}</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{formatDate(activity.timestamp)}</p>
          </div>
        </div>
        );
      })}
    </div>
  );
}

function TicketHistoryTab({ ticketId }: { ticketId: number }) {
  const historyQuery = useQuery({
    queryKey: ["tickets", ticketId, "history"],
    queryFn: () => ticketApi.listActivities(ticketId),
  });
  const activities = historyQuery.data?.results ?? [];
  const isAssignment = (activity: TicketActivity) =>
    activity.action === "assigned" || /assigned:/i.test(activity.description);
  const assignmentHistory = activities.filter(isAssignment);
  const updateHistory = activities.filter(
    (activity) => !isAssignment(activity) && activity.action !== "commented",
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pt-4">
      {historyQuery.isLoading ? (
        <div className="space-y-4"><Skeleton className="h-56 w-full" /><Skeleton className="h-56 w-full" /></div>
      ) : historyQuery.isError ? (
        <Card>
          <CardContent className="flex min-h-48 flex-col items-center justify-center gap-3">
            <p className="text-sm text-destructive">Unable to load ticket history.</p>
            <Button variant="outline" onClick={() => historyQuery.refetch()}>Try again</Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader><CardTitle>Update history</CardTitle><CardDescription>Ticket creation and changes to its details or status.</CardDescription></CardHeader>
            <CardContent><ActivityList activities={updateHistory} emptyText="No ticket updates yet." /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Assignment history</CardTitle><CardDescription>Changes to the ticket owner.</CardDescription></CardHeader>
            <CardContent><ActivityList activities={assignmentHistory} emptyText="No assignment changes yet." /></CardContent>
          </Card>
          {historyQuery.data?.next && (
            <p className="text-center text-xs text-muted-foreground">Showing the latest {activities.length} history items.</p>
          )}
        </>
      )}
    </div>
  );
}

function TicketDetailPageInner() {
  const navigate = useNavigate();
  const { ticketId: ticketIdParam } = useParams<{ ticketId: string }>();
  const [searchParams] = useSearchParams();
  const ticketId = Number(ticketIdParam);
  const initialTab = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(() =>
    initialTab === "comments" || initialTab === "history"
      ? initialTab
      : "overview",
  );
  const { isAnyDirty, dirtyTabs, setTabDirty } = useDirtyRegistry();
  const ticketQuery = useQuery<Ticket>({
    queryKey: ["tickets", ticketIdParam],
    queryFn: () => ticketApi.getById(ticketId),
    enabled: Number.isInteger(ticketId) && ticketId > 0,
  });
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isAnyDirty && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => () => setTabDirty("overview", false), [setTabDirty]);

  if (ticketQuery.isLoading) {
    return (
      <div className="container mx-auto max-w-6xl space-y-6 py-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (ticketQuery.isError || !ticketQuery.data) {
    return (
      <div className="container mx-auto space-y-4 py-6">
        <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/tickets")}>
          <ArrowLeft className="mr-2 h-4 w-4" />Back to tickets
        </Button>
        <Card>
          <CardContent className="flex min-h-56 flex-col items-center justify-center gap-3">
            <AlertCircle className="h-10 w-10 text-destructive" />
            <p className="text-sm text-destructive">Unable to load this ticket.</p>
            <Button variant="outline" onClick={() => ticketQuery.refetch()}>Try again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const ticket = ticketQuery.data;

  return (
    <div className="container mx-auto max-w-6xl space-y-6 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/tickets")}>
            <ArrowLeft className="mr-2 h-4 w-4" />Back to tickets
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Ticket #{ticket.id}</h1>
            <Badge variant="secondary">{TICKET_STATUS_MAP[ticket.status] ?? ticket.status}</Badge>
            <Badge variant="outline">{TICKET_PRIORITY_MAP[ticket.priority] ?? ticket.priority}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{ticket.title}</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mx-auto flex w-fit max-w-full overflow-x-auto">
          {Object.entries(TAB_LABELS).map(([key, label]) => (
            <TabsTrigger key={key} value={key}>
              {label}
              {dirtyTabs[key] && <span className="ml-1.5 h-1.5 w-1.5 rounded-full bg-primary" />}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="overview" forceMount className={activeTab === "overview" ? undefined : "hidden"}>
          <TicketOverviewTab ticket={ticket} />
        </TabsContent>
        <TabsContent value="comments">
          <TicketCommentsTab ticketId={ticket.id} />
        </TabsContent>
        <TabsContent value="history">
          <TicketHistoryTab ticketId={ticket.id} />
        </TabsContent>
      </Tabs>

      <AlertDialog open={blocker.state === "blocked"}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You have unsaved changes</AlertDialogTitle>
            <AlertDialogDescription>Save or discard your ticket changes before leaving this page.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => blocker.state === "blocked" && blocker.reset()}>Stay on page</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setTabDirty("overview", false);
                if (blocker.state === "blocked") blocker.proceed();
              }}
            >
              Discard &amp; leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function TicketDetailPage() {
  return (
    <DirtyProvider>
      <TicketDetailPageInner />
    </DirtyProvider>
  );
}
