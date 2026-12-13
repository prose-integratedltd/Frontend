import { API } from "@/api";

export interface ChatMember {
  id: number;
  name: string;
  department: string | null;
}

export interface ChatRoom {
  id: number;
  job_id: string;
  room_type: "job" | "general" | "department";
  department: string | null;
  name: string;
  job_category: string | null;
  created_at: string;
  members: ChatMember[];
}

export interface ChatMessage {
  id: number;
  room: number;
  sender: number | null;
  sender_name: string;
  sender_avatar: string | null;
  message_type: "text" | "file" | "image" | "system";
  body: string;
  sent_at: string;
  is_deleted: boolean;
  has_update_tag: boolean;
  reply_to: number | null;
  reply_preview: {
    id: number;
    body: string;
    sender_name: string;
  } | null;
  mentioned_users: number[];
}

interface Paginated<T> {
  results: T[];
}

export const chatApi = {
  rooms: async (): Promise<ChatRoom[]> => {
    const { data } = await API.get<Paginated<ChatRoom>>("/chat-rooms/", {
      params: { page_size: 100 },
    });
    return data.results;
  },

  messages: async (roomId: number): Promise<ChatMessage[]> => {
    const { data } = await API.get<Paginated<ChatMessage>>("/chat-messages/", {
      params: { room: roomId, page_size: 100, ordering: "sent_at" },
    });
    return data.results;
  },

  send: async (payload: {
    room: number;
    body: string;
    reply_to?: number;
    mentioned_users: number[];
  }): Promise<ChatMessage> => {
    const { data } = await API.post<ChatMessage>("/chat-messages/", payload);
    return data;
  },
};
