import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import MeetingsPage from "./MeetingsPage";
import { meetingsApi } from "../api/meetings.api";

vi.mock("../api/meetings.api", () => ({
  meetingsApi: {
    list: vi.fn(),
    users: vi.fn(),
    create: vi.fn(),
    cancel: vi.fn(),
    delete: vi.fn(),
    respond: vi.fn(),
    joinToken: vi.fn(),
  },
}));

vi.mock("@/store/hooks", () => ({
  useAppSelector: () => ({
    id: "1",
    firstName: "Alex",
    lastName: "Organizer",
  }),
}));

vi.mock("../components/JitsiMeeting", () => ({
  JitsiMeeting: () => <div data-testid="jitsi-meeting" />,
}));

const meeting = {
  public_id: "0d2184fb-e6a4-4c26-8eaa-72a46298fe23",
  title: "Project sync",
  description: "Weekly update",
  organizer: 1,
  organizer_name: "Alex Organizer",
  starts_at: "2027-10-24T17:00:00Z",
  ends_at: "2027-10-24T18:00:00Z",
  status: "scheduled" as const,
  related_object: null,
  participants: [
    {
      id: 1,
      name: "Alex Organizer",
      role: "organizer" as const,
      invitation_status: "accepted" as const,
    },
  ],
};

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MeetingsPage />
    </QueryClientProvider>,
  );
}

describe("MeetingsPage", () => {
  beforeEach(() => {
    vi.mocked(meetingsApi.list).mockResolvedValue([meeting]);
    vi.mocked(meetingsApi.users).mockResolvedValue([
      { id: 1, name: "Alex Organizer", department: "IT" },
      { id: 2, name: "Sam Participant", department: "HR" },
    ]);
    vi.mocked(meetingsApi.create).mockResolvedValue(meeting);
    vi.mocked(meetingsApi.cancel).mockResolvedValue();
    vi.mocked(meetingsApi.delete).mockResolvedValue();
    vi.mocked(meetingsApi.respond).mockResolvedValue();
    vi.mocked(meetingsApi.joinToken).mockResolvedValue({
      domain: "meet.example.test",
      room: "prose-room",
      token: "token",
      expires_at: "2027-10-24T18:00:00Z",
    });
  });

  it("lists meetings and only shows other active users as invitees", async () => {
    renderPage();

    expect(await screen.findByText("Project sync")).toBeTruthy();
    await screen.findByText("Sam Participant");
    expect(screen.getAllByRole("checkbox")[0]).toBeTruthy();
    expect(screen.queryByLabelText("Alex Organizer")).toBeNull();
  });

  it("submits a meeting with selected invitees and ISO dates", async () => {
    renderPage();

    fireEvent.change(await screen.findByLabelText("Meeting title"), {
      target: { value: "Planning session" },
    });
    fireEvent.change(screen.getByLabelText("Starts"), {
      target: { value: "2026-10-25T10:00" },
    });
    fireEvent.change(screen.getByLabelText("Ends"), {
      target: { value: "2026-10-25T11:00" },
    });
    fireEvent.click(screen.getAllByRole("checkbox")[0]);
    fireEvent.click(screen.getByRole("button", { name: "Schedule meeting" }));

    await waitFor(() =>
      expect(meetingsApi.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Planning session",
          participant_ids: [2],
          cohost_ids: [],
          starts_at: new Date("2026-10-25T10:00").toISOString(),
          ends_at: new Date("2026-10-25T11:00").toISOString(),
        }),
      ),
    );
  });

  it("does not submit a meeting with an end before its start", async () => {
    renderPage();

    fireEvent.change(await screen.findByLabelText("Meeting title"), {
      target: { value: "Invalid session" },
    });
    fireEvent.change(screen.getByLabelText("Starts"), {
      target: { value: "2026-10-25T11:00" },
    });
    fireEvent.change(screen.getByLabelText("Ends"), {
      target: { value: "2026-10-25T10:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Schedule meeting" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(meetingsApi.create).not.toHaveBeenCalled();
  });

  it("submits selected co-hosts with the invite list", async () => {
    renderPage();

    fireEvent.change(await screen.findByLabelText("Meeting title"), {
      target: { value: "Co-host session" },
    });
    fireEvent.change(screen.getByLabelText("Starts"), {
      target: { value: "2026-10-25T10:00" },
    });
    fireEvent.change(screen.getByLabelText("Ends"), {
      target: { value: "2026-10-25T11:00" },
    });
    fireEvent.click(screen.getByLabelText("Co-host: Sam Participant"));
    fireEvent.click(screen.getByRole("button", { name: "Schedule meeting" }));

    await waitFor(() =>
      expect(meetingsApi.create).toHaveBeenCalledWith(
        expect.objectContaining({
          participant_ids: [],
          cohost_ids: [2],
        }),
      ),
    );
  });

  it("requests a server-issued token before rendering the Jitsi client", async () => {
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Join" }));

    await waitFor(() =>
      expect(meetingsApi.joinToken).toHaveBeenCalledWith(meeting.public_id),
    );
    expect(await screen.findByTestId("jitsi-meeting")).toBeTruthy();
  });

  it("cancels scheduled meetings through the API", async () => {
    renderPage();
    vi.spyOn(window, "confirm").mockReturnValue(true);

    fireEvent.click(await screen.findByRole("button", { name: "Cancel" }));

    await waitFor(() =>
      expect(meetingsApi.cancel).toHaveBeenCalledWith(meeting.public_id),
    );
  });

  it.each(["ended", "expired", "cancelled"] as const)(
    "allows organizers to delete %s meetings",
    async (status) => {
    vi.mocked(meetingsApi.list).mockResolvedValue([
      {
        ...meeting,
        ends_at: "2027-10-24T18:00:00Z",
        status,
      },
    ]);
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Delete" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() =>
      expect(meetingsApi.delete).toHaveBeenCalledWith(meeting.public_id),
    );
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Join" })).toBeNull();
    },
  );

  it("does not show delete for meetings whose status is still scheduled", async () => {
    vi.mocked(meetingsApi.list).mockResolvedValue([
      { ...meeting, ends_at: "2026-10-24T18:00:00Z" },
    ]);
    renderPage();

    expect(await screen.findByRole("button", { name: "Cancel" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
  });
});
