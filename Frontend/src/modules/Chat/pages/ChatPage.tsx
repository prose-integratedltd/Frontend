import { useMemo, useState, type KeyboardEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Reply, Send } from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useSearchParams } from "react-router-dom";
import { chatApi, type ChatMessage, type ChatRoom } from "../api/chat.api";

const EMOJIS = ["😀", "😂", "😍", "😊", "👍", "🙏", "🎉", "❤️", "🔥", "✅"];

function ChatPage() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [taggedUsers, setTaggedUsers] = useState<number[]>([]);

  const roomsQuery = useQuery({
    queryKey: ["chat", "rooms"],
    queryFn: chatApi.rooms,
  });
  const rooms = useMemo(() => roomsQuery.data ?? [], [roomsQuery.data]);
  const selectedRoom =
    rooms.find((room) => room.id === selectedRoomId) ??
    rooms.find((room) => room.job_id === searchParams.get("room")) ??
    rooms[0] ??
    null;
  const messagesQuery = useQuery({
    queryKey: ["chat", "messages", selectedRoom?.id],
    queryFn: () => chatApi.messages(selectedRoom!.id),
    enabled: !!selectedRoom,
    refetchInterval: 4000,
  });
  const messages = messagesQuery.data ?? [];

  const sendMutation = useMutation({
    mutationFn: chatApi.send,
    onSuccess: () => {
      setBody("");
      setReplyTo(null);
      setTaggedUsers([]);
      void queryClient.invalidateQueries({
        queryKey: ["chat", "messages", selectedRoom?.id],
      });
    },
  });

  const memberSuggestions = useMemo(() => {
    const match = body.match(/(?:^|\s)@([\p{L}\p{N}_.-]*)$/u);
    if (!match || !selectedRoom) return [];
    const search = match[1].toLocaleLowerCase();
    return selectedRoom.members
      .filter((member) => member.name.toLocaleLowerCase().includes(search))
      .slice(0, 6);
  }, [body, selectedRoom]);

  const groupedRooms = useMemo(
    () => ({
      general: rooms.filter((room) => room.room_type === "general"),
      department: rooms.filter((room) => room.room_type === "department"),
      job: rooms.filter((room) => room.room_type === "job"),
    }),
    [rooms],
  );

  const submitMessage = () => {
    const trimmedBody = body.trim();
    if (!trimmedBody || !selectedRoom || sendMutation.isPending) return;
    const mentioned_users = selectedRoom.members
      .filter(
        (member) =>
          taggedUsers.includes(member.id) &&
          trimmedBody.includes(`@${member.name}`),
      )
      .map((member) => member.id);
    sendMutation.mutate({
      room: selectedRoom.id,
      body: trimmedBody,
      reply_to: replyTo?.id,
      mentioned_users,
    });
  };

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  };

  const selectMention = (userId: number, name: string) => {
    setBody((current) =>
      current.replace(/(?:^|\s)@([\p{L}\p{N}_.-]*)$/u, (match) => {
        const leadingSpace = match.startsWith(" ") ? " " : "";
        return `${leadingSpace}@${name} `;
      }),
    );
    setTaggedUsers((current) =>
      current.includes(userId) ? current : [...current, userId],
    );
  };

  const renderRoomGroup = (title: string, entries: ChatRoom[]) => (
    <section className="space-y-1" key={title}>
      <h2 className="px-3 pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h2>
      {entries.map((room) => (
        <button
          key={room.id}
          type="button"
          onClick={() => setSelectedRoomId(room.id)}
          className={cn(
            "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-accent",
            selectedRoom?.id === room.id && "bg-accent font-medium",
          )}
        >
          <MessageCircle className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{room.name}</span>
        </button>
      ))}
    </section>
  );

  return (
    <div className="container mx-auto h-[calc(100vh-7rem)] min-h-[32rem] py-4">
      <div className="grid h-full overflow-hidden rounded-lg border md:grid-cols-[16rem_1fr]">
        <aside className="flex min-h-0 flex-col border-b bg-muted/20 md:border-b-0 md:border-r">
          <div className="shrink-0 border-b px-4 py-3">
            <h1 className="font-semibold">Chat</h1>
            <p className="text-xs text-muted-foreground">
              General, department, and job conversations
            </p>
          </div>
          <ScrollArea className="min-h-0 flex-1 p-2">
            {roomsQuery.isLoading ? (
              <p className="p-3 text-sm text-muted-foreground">Loading chats…</p>
            ) : roomsQuery.isError ? (
              <p className="p-3 text-sm text-destructive">
                Could not load chat rooms.
              </p>
            ) : (
              <div>
                {renderRoomGroup("General", groupedRooms.general)}
                {renderRoomGroup("Departments", groupedRooms.department)}
                {renderRoomGroup("Job chats", groupedRooms.job)}
              </div>
            )}
          </ScrollArea>
        </aside>

        <section className="flex min-h-0 flex-col">
          {selectedRoom ? (
            <>
              <header className="border-b px-5 py-3">
                <h2 className="font-semibold">{selectedRoom.name}</h2>
                <p className="text-xs text-muted-foreground">
                  {selectedRoom.members.length} members
                </p>
              </header>

              <ScrollArea className="min-h-0 flex-1 px-5 py-4">
                {messagesQuery.isLoading ? (
                  <p className="text-sm text-muted-foreground">
                    Loading messages…
                  </p>
                ) : messages.length === 0 ? (
                  <div className="flex h-full min-h-48 items-center justify-center text-sm text-muted-foreground">
                    No messages yet. Start the conversation.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <article key={message.id} className="group flex gap-3">
                          <Avatar className="size-8">
                            <AvatarImage
                              src={message.sender_avatar ?? undefined}
                              alt={message.sender_name}
                            />
                            <AvatarFallback className="text-xs font-medium">
                              {message.sender_name.slice(0, 1).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm font-medium">
                              {message.sender_name}
                            </span>
                            <time className="text-xs text-muted-foreground">
                              {new Date(message.sent_at).toLocaleString()}
                            </time>
                          </div>
                          {message.reply_preview && (
                            <div className="mb-1 mt-1 border-l-2 pl-2 text-xs text-muted-foreground">
                              Replying to {message.reply_preview.sender_name}:{" "}
                              {message.reply_preview.body}
                            </div>
                          )}
                          <p className="whitespace-pre-wrap break-words text-sm">
                            {message.body}
                          </p>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="mt-1 h-7 px-2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                            onClick={() => setReplyTo(message)}
                          >
                            <Reply className="mr-1 size-3.5" />
                            Reply
                          </Button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </ScrollArea>

              <div className="relative border-t p-3">
                {replyTo && (
                  <div className="mb-2 flex items-center justify-between rounded bg-muted px-3 py-2 text-xs">
                    <span className="truncate">
                      Replying to {replyTo.sender_name}: {replyTo.body}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setReplyTo(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
                {memberSuggestions.length > 0 && (
                  <div className="absolute bottom-full left-3 z-10 mb-1 w-64 rounded-md border bg-popover p-1 shadow-md">
                    {memberSuggestions.map((member) => (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => selectMention(member.id, member.name)}
                        className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-accent"
                      >
                        {member.name}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Textarea
                      value={body}
                      onChange={(event) => setBody(event.target.value)}
                      onKeyDown={handleComposerKeyDown}
                      placeholder="Write a message… Use @ to mention someone"
                      className="min-h-11 max-h-36 resize-y text-sm"
                      aria-label="Chat message"
                    />
                    <div className="mt-1 flex items-center gap-1">
                      {EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          className="rounded p-1 text-base hover:bg-accent"
                          aria-label={`Insert ${emoji}`}
                          onClick={() => setBody((current) => `${current}${emoji}`)}
                        >
                          {emoji}
                        </button>
                      ))}
                      <span className="ml-auto text-xs text-muted-foreground">
                        Enter to send · Shift+Enter for new line
                      </span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={submitMessage}
                    disabled={!body.trim() || sendMutation.isPending}
                    aria-label="Send message"
                  >
                    <Send className="mr-2 size-4" />
                    Send
                  </Button>
                </div>
                {sendMutation.isError && (
                  <p className="mt-2 text-xs text-destructive">
                    Message could not be sent. Please try again.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
              {roomsQuery.isLoading
                ? "Loading chat rooms…"
                : "You do not have any chat rooms available."}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default ChatPage;
