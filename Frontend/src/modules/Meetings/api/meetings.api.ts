import { API } from "@/api";

export interface MeetingParticipant {
  id: number;
  name: string;
  role: "organizer" | "cohost" | "participant";
  invitation_status: "invited" | "accepted" | "declined";
}

export interface Meeting {
  public_id: string;
  title: string;
  description: string;
  organizer: number;
  organizer_name: string;
  starts_at: string;
  ends_at: string;
  status: "scheduled" | "live" | "ended" | "expired" | "cancelled";
  related_object: { type: string; id: number } | null;
  participants: MeetingParticipant[];
}

export interface MeetingUser {
  id: number;
  name: string;
  department: string | null;
}

interface Paginated<T> {
  results: T[];
}

export interface JoinToken {
  domain: string;
  room: string;
  token: string;
  expires_at: string;
}

export const meetingsApi = {
  list: async (): Promise<Meeting[]> => {
    const { data } = await API.get<Paginated<Meeting>>("/meetings/", {
      params: { page_size: 100, ordering: "starts_at" },
    });
    return data.results;
  },

  users: async (): Promise<MeetingUser[]> => {
    const { data } = await API.get<Paginated<Record<string, unknown>>>(
      "/meetings/candidates/",
      { params: { page_size: 100 } },
    );
    return data.results.map((user) => ({
      id: Number(user.id),
      name: String(user.name),
      department: user.department ? String(user.department) : null,
    }));
  },

  create: async (payload: {
    title: string;
    description: string;
    starts_at: string;
    ends_at: string;
    participant_ids: number[];
    cohost_ids: number[];
  }): Promise<Meeting> => {
    const { data } = await API.post<Meeting>("/meetings/", payload);
    return data;
  },

  cancel: async (meetingId: string): Promise<void> => {
    await API.delete(`/meetings/${meetingId}/`);
  },

  delete: async (meetingId: string): Promise<void> => {
    await API.delete(`/meetings/${meetingId}/`);
  },

  respond: async (
    meetingId: string,
    invitation_status: "accepted" | "declined",
  ): Promise<void> => {
    await API.post(`/meetings/${meetingId}/response/`, { invitation_status });
  },

  joinToken: async (meetingId: string): Promise<JoinToken> => {
    const { data } = await API.post<JoinToken>(
      `/meetings/${meetingId}/join-token/`,
    );

    return data;
  },
};
