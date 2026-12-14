import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarClock,
  Check,
  LoaderCircle,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { DeleteButton } from "@/components/DeleteButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { JitsiMeeting } from "../components/JitsiMeeting";
import {
  meetingsApi,
  type JoinToken,
  type Meeting,
  type MeetingUser,
} from "../api/meetings.api";
import { useAppSelector } from "@/store/hooks";

function toIso(localDate: string) {
  return new Date(localDate).toISOString();
}

function formatMeetingTime(value: string) {
  return new Date(value).toLocaleString();
}

const MEETING_JOIN_EARLY_WINDOW_MS = 15 * 60 * 1000;

function getMeetingStatus(meeting: Meeting, now: number): Meeting["status"] {
  if (
    meeting.status === "scheduled" &&
    Date.parse(meeting.ends_at) <= now
  ) {
    return "expired";
  }
  return meeting.status;
}

function canDeleteMeeting(status: Meeting["status"]) {
  return !["scheduled", "live"].includes(status);
}

function canJoinMeeting(meeting: Meeting, now: number) {
  const startsAt = Date.parse(meeting.starts_at);
  const endsAt = Date.parse(meeting.ends_at);

  return (
    ["scheduled", "live"].includes(meeting.status) &&
    startsAt - MEETING_JOIN_EARLY_WINDOW_MS <= now &&
    now <= endsAt
  );
}

export default function MeetingsPage() {
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);
  const meetingsQuery = useQuery({
    queryKey: ["meetings"],
    queryFn: meetingsApi.list,
  });
  const usersQuery = useQuery({
    queryKey: ["meeting-candidates"],
    queryFn: meetingsApi.users,
  });
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [selectedCohosts, setSelectedCohosts] = useState<number[]>([]);
  const [joiningMeeting, setJoiningMeeting] = useState<Meeting | null>(null);
  const [joinTicket, setJoinTicket] = useState<JoinToken | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const meetings = useMemo(() => meetingsQuery.data ?? [], [meetingsQuery.data]);
  useEffect(() => {
    const boundaries = meetings
      .filter((meeting) => ["scheduled", "live"].includes(meeting.status))
      .flatMap((meeting) => [
        Date.parse(meeting.starts_at) - MEETING_JOIN_EARLY_WINDOW_MS,
        Date.parse(meeting.ends_at),
      ])
      .filter((boundary) => Number.isFinite(boundary) && boundary > now);
    const nextBoundary = Math.min(...boundaries);
    if (!Number.isFinite(nextBoundary)) return;

    const timeout = window.setTimeout(
      () => setNow(Date.now()),
      Math.min(nextBoundary - now, 2_147_483_647),
    );
    return () => window.clearTimeout(timeout);
  }, [meetings, now]);

  const users = useMemo(
    () =>
      (usersQuery.data ?? []).filter(
        (candidate) => candidate.id !== Number(user?.id),
      ),
    [usersQuery.data, user?.id],
  );

  const createMutation = useMutation({
    mutationFn: (payload: Parameters<typeof meetingsApi.create>[0]) =>
      meetingsApi.create(payload),
    onSuccess: () => {
      toast.success("Meeting scheduled.");
      setTitle("");
      setDescription("");
      setStartsAt("");
      setEndsAt("");
      setSelectedUsers([]);
      setSelectedCohosts([]);
      setFormError(null);
      void queryClient.invalidateQueries({ queryKey: ["meetings"] });
    },
    onError: () =>
      setFormError(
        "Could not schedule the meeting. Check the details and try again.",
      ),
  });

  const respondMutation = useMutation({
    mutationFn: ({
      meetingId,
      invitationStatus,
    }: {
      meetingId: string;
      invitationStatus: "accepted" | "declined";
    }) => meetingsApi.respond(meetingId, invitationStatus),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["meetings"] }),
    onError: () => toast.error("Could not update the invitation response."),
  });

  const joinMutation = useMutation({
    mutationFn: (meetingId: string) => meetingsApi.joinToken(meetingId),
    onSuccess: (ticket) => setJoinTicket(ticket),
    onError: () => {
      setJoiningMeeting(null);
      toast.error("Could not join this meeting.", {
        description:
          "The meeting may be outside its join window or Jitsi is not configured.",
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (meetingId: string) => meetingsApi.cancel(meetingId),
    onSuccess: () => {
      toast.success("Meeting cancelled.");
      void queryClient.invalidateQueries({ queryKey: ["meetings"] });
    },
    onError: () => toast.error("Could not cancel the meeting."),
  });

  const deleteMutation = useMutation({
    mutationFn: (meetingId: string) => meetingsApi.delete(meetingId),
    onSuccess: () => {
      toast.success("Expired meeting deleted.");
      void queryClient.invalidateQueries({ queryKey: ["meetings"] });
    },
    onError: () => toast.error("Could not delete the meeting."),
  });

  const submitMeeting = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !startsAt || !endsAt) {
      setFormError("Enter a title, start time, and end time.");
      return;
    }
    if (new Date(endsAt) <= new Date(startsAt)) {
      setFormError("Meeting end time must be after its start time.");
      return;
    }
    createMutation.mutate({
      title: title.trim(),
      description: description.trim(),
      starts_at: toIso(startsAt),
      ends_at: toIso(endsAt),
      participant_ids: selectedUsers,
      cohost_ids: selectedCohosts,
    });
  };

  const enterMeeting = (meeting: Meeting) => {
    setJoiningMeeting(meeting);
    joinMutation.mutate(meeting.public_id);
  };

  const closeMeeting = () => {
    setJoiningMeeting(null);
    setJoinTicket(null);
    void queryClient.invalidateQueries({ queryKey: ["meetings"] });
  };

  const isOrganizer = (meeting: Meeting) =>
    meeting.organizer === Number(user?.id);



  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4">
      <header>
        <h1 className="text-2xl font-semibold">Meetings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Schedule and join secure team meetings.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Schedule a meeting</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submitMeeting} className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span>Meeting title</span>
              <Input
                aria-label="Meeting title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
                required
              />
            </label>
            <label className="space-y-1 text-sm">
              <span>Description</span>
              <Input
                aria-label="Description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            <label className="space-y-1 text-sm">
              <span>Starts</span>
              <Input
                aria-label="Starts"
                type="datetime-local"
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
                required
              />
            </label>
            <label className="space-y-1 text-sm">
              <span>Ends</span>
              <Input
                aria-label="Ends"
                type="datetime-local"
                value={endsAt}
                onChange={(event) => setEndsAt(event.target.value)}
                required
              />
            </label>
            <fieldset className="space-y-2 md:col-span-2">
              <legend className="text-sm font-medium">
                Invite participants
              </legend>
              {usersQuery.isLoading ? (
                <p className="text-sm text-muted-foreground">Loading staff…</p>
              ) : usersQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                  Staff list is unavailable. You can still schedule without
                  invitees.
                </p>
              ) : users.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No other active staff members are available.
                </p>
              ) : (
                <div className="grid max-h-40 gap-2 overflow-auto rounded-md border p-3 sm:grid-cols-2 lg:grid-cols-3">
                  {users.map((candidate: MeetingUser) => (
                    <div
                      key={candidate.id}
                      className="flex items-center gap-3 text-sm"
                    >
                      <label className="flex min-w-0 items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(candidate.id)}
                          onChange={(event) =>
                            setSelectedUsers((current) =>
                              event.target.checked
                                ? [...current, candidate.id]
                                : current.filter((id) => id !== candidate.id),
                            )
                          }
                        />
                        <span className="truncate">
                          {candidate.name}
                          {candidate.department ? (
                            <span className="text-muted-foreground">
                              {" "}
                              · {candidate.department}
                            </span>
                          ) : null}
                        </span>
                      </label>
                      <label className="ml-auto flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                        <input
                          type="checkbox"
                          aria-label={`Co-host: ${candidate.name}`}
                          checked={selectedCohosts.includes(candidate.id)}
                          onChange={(event) =>
                            setSelectedCohosts((current) =>
                              event.target.checked
                                ? [...current, candidate.id]
                                : current.filter((id) => id !== candidate.id),
                            )
                          }
                        />
                        Co-host
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </fieldset>
            {formError && (
              <p
                role="alert"
                className="text-sm text-destructive md:col-span-2"
              >
                {formError}
              </p>
            )}
            <div className="md:col-span-2">
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && (
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                )}
                Schedule meeting
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Your meetings</h2>
        {meetingsQuery.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading meetings…</p>
        ) : meetingsQuery.isError ? (
          <p role="alert" className="text-sm text-destructive">
            Could not load meetings. Refresh and try again.
          </p>
        ) : meetings.length === 0 ? (
          <Card>
            <CardContent className="flex items-center gap-3 py-6 text-sm text-muted-foreground">
              <CalendarClock className="size-5" />
              No meetings found.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {meetings.map((meeting) => {
              const participant = meeting.participants.find(
                (person) => person.id === Number(user?.id),
              );
              const canRespond =
                !isOrganizer(meeting) &&
                participant?.invitation_status === "invited";
              const status = getMeetingStatus(meeting, now);
              const canDelete = canDeleteMeeting(status);
              const canJoin =
                participant?.invitation_status !== "declined" &&
                canJoinMeeting(meeting, now);
              return (
                <Card key={meeting.public_id}>
                  <CardContent className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <h3 className="font-medium">{meeting.title}</h3>
                      {meeting.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {meeting.description}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-muted-foreground">
                        {formatMeetingTime(meeting.starts_at)} -{" "}
                        {formatMeetingTime(meeting.ends_at)}
                        {" · "}
                        {isOrganizer(meeting)
                          ? "Organizer"
                          : `Organized by ${meeting.organizer_name}`}
                        {" · "}
                        {status}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {canRespond && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={respondMutation.isPending}
                            onClick={() =>
                              respondMutation.mutate({
                                meetingId: meeting.public_id,
                                invitationStatus: "accepted",
                              })
                            }
                          >
                            <Check className="mr-1 size-4" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={respondMutation.isPending}
                            onClick={() =>
                              respondMutation.mutate({
                                meetingId: meeting.public_id,
                                invitationStatus: "declined",
                              })
                            }
                          >
                            <X className="mr-1 size-4" />
                            Decline
                          </Button>
                        </>
                      )}
                      {canJoin && (
                        <Button
                          size="sm"
                          disabled={joinMutation.isPending}
                          onClick={() => enterMeeting(meeting)}
                        >
                          {joinMutation.isPending &&
                          joiningMeeting?.public_id === meeting.public_id ? (
                            <LoaderCircle className="mr-2 size-4 animate-spin" />
                          ) : (
                            <Video className="mr-2 size-4" />
                          )}
                          Join
                        </Button>
                      )}
                      {canDelete && (
                        <DeleteButton
                          size="sm"
                          title="Delete expired meeting?"
                          itemLabel={`expired meeting "${meeting.title}"`}
                          disabled={
                            !isOrganizer(meeting) || deleteMutation.isPending
                          }
                          onDelete={() =>
                            deleteMutation.mutateAsync(meeting.public_id)
                          }
                        />
                      )}
                      {isOrganizer(meeting) &&
                        ["scheduled", "live"].includes(meeting.status) && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={cancelMutation.isPending}
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Cancel "${meeting.title}"? Participants will be notified.`,
                                )
                              ) {
                                cancelMutation.mutate(meeting.public_id);
                              }
                            }}
                          >
                            Cancel
                          </Button>
                        )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {joiningMeeting && joinTicket && (
        <JitsiMeeting
          ticket={joinTicket}
          displayName={
            `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() ||
            "ProseOne user"
          }
          onClose={closeMeeting}
        />
      )}
      {joiningMeeting && !joinTicket && joinMutation.isPending && (
        <div
          role="status"
          className="fixed inset-0 z-40 flex items-center justify-center bg-background/80"
        >
          <LoaderCircle className="mr-2 size-5 animate-spin" />
          <span>Preparing secure meeting…</span>
        </div>
      )}
    </div>
  );
}
