import { useEffect, useRef, useState } from "react";
import { useLocation, useOutletContext, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import ChatHeader from "../components/chat/ChatHeader";
import MessageBubble from "../components/chat/MessageBubble";
import MessageComposer from "../components/chat/MessageComposer";
import TypingIndicator from "../components/chat/TypingIndicator";
import ChatSkeleton from "../components/skeletons/ChatSkeleton";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { fetchMessages, markMessagesAsRead } from "../api/chatApi";

export default function Chat() {
  const { conversationId } = useParams();
  const location = useLocation();
  const { openMobileSidebar, onSidebarMessageSent } = useOutletContext() || {};
  const { user } = useAuth();
  const { socket, isConnected, onlineUserIds } = useSocket();

  const conversation = location.state?.conversation;

  const participant =
    conversation?.participant ||
    conversation?.participants?.find(
      (p) => String(p._id) !== String(user?._id),
    ) ||
    conversation?.user ||
    null;

  const [participantLastSeen, setParticipantLastSeen] = useState(
    participant?.lastSeen ?? null,
  );

  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  // Wired to false for now — flip this once typing socket events exist.
  const [isPeerTyping, setIsPeerTyping] = useState(false);

  const scrollAnchorRef = useRef(null);

  useEffect(() => {
    setParticipantLastSeen(participant?.lastSeen ?? null);
  }, [participant?._id, participant?.lastSeen]);

  useEffect(() => {
    if (!socket || !participant?._id) return;

    const handleUserOffline = ({ userId, lastSeen }) => {
      if (String(userId) !== String(participant._id)) return;

      setParticipantLastSeen(lastSeen);
    };

    socket.on("user-offline", handleUserOffline);

    return () => {
      socket.off("user-offline", handleUserOffline);
    };
  }, [socket, participant?._id]);

  useEffect(() => {
    if (!socket || !isConnected || !conversationId) {
      setIsPeerTyping(false);
      return;
    }

    const handleUserTyping = (data) => {
      if (String(data.conversationId) === String(conversationId)) {
        setIsPeerTyping(true);
      }
    };

    const handleUserStopTyping = (data) => {
      if (String(data.conversationId) === String(conversationId)) {
        setIsPeerTyping(false);
      }
    };

    socket.on("user-typing", handleUserTyping);
    socket.on("user-stop-typing", handleUserStopTyping);

    return () => {
      socket.off("user-typing", handleUserTyping);
      socket.off("user-stop-typing", handleUserStopTyping);
      setIsPeerTyping(false);
    };
  }, [socket, isConnected, conversationId]);

  useEffect(() => {
    if (!socket || !isConnected || !conversationId) {
      return;
    }

    const handleNewMessage = ({ message }) => {
      if (
        String(message.conversation) !== String(conversationId) &&
        String(message.conversation?._id) !== String(conversationId)
      ) {
        return;
      }

      setMessages((previousMessages) => {
        const alreadyExists = previousMessages.some(
          (existingMessage) =>
            String(existingMessage._id) === String(message._id),
        );

        if (alreadyExists) {
          return previousMessages;
        }

        return [...previousMessages, message];
      });

      const senderId = message.sender?._id ?? message.sender;
      const currentUserId = user?._id ?? user?.id;

      if (String(senderId) !== String(currentUserId)) {
        markMessagesAsRead(conversationId).catch(console.error);
      }
    };

    socket.on("new-message", handleNewMessage);

    return () => {
      socket.off("new-message", handleNewMessage);
    };
  }, [socket, isConnected, conversationId]);

  useEffect(() => {
    if (!socket) return;

    const handleMessagesRead = ({
      conversationId: eventConversationId,
      readerId,
    }) => {
      if (String(eventConversationId) !== String(conversationId)) return;

      if (String(readerId) === String(user?._id ?? user?.id)) return;

      setMessages((prev) =>
        prev.map((message) => {
          const senderId = message.sender?._id ?? message.sender;

          if (String(senderId) !== String(user?._id ?? user?.id)) {
            return message;
          }

          const readBy = message.readBy ?? [];

          if (readBy.some((id) => String(id?._id ?? id) === String(readerId))) {
            return message;
          }

          return {
            ...message,
            readBy: [...readBy, readerId],
          };
        }),
      );
    };

    socket.on("messages-read", handleMessagesRead);

    return () => {
      socket.off("messages-read", handleMessagesRead);
    };
  }, [socket, conversationId, user]);

  useEffect(() => {
    if (!socket || !isConnected || !conversationId) {
      return;
    }

    socket.emit("join-conversation", conversationId);

    return () => {
      socket.emit("leave-conversation", conversationId);
    };
  }, [socket, isConnected, conversationId]);

  useEffect(() => {
    let isMounted = true;
    async function loadMessages() {
      setIsLoading(true);
      try {
        if (conversation?.isNew) {
          // Brand-new conversation from search results — no history yet.
          if (isMounted) setMessages([]);
        } else if (conversationId) {
          const data = await fetchMessages(conversationId);

          if (isMounted) {
            setMessages(data?.messages ?? []);
            if (data?.participant) {
              setParticipantLastSeen(data.participant.lastSeen ?? null);
            }
            await markMessagesAsRead(conversationId);
          }
        }
      } catch (err) {
        toast.error(err?.message || "Could not load this conversation.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    loadMessages();
    return () => {
      isMounted = false;
    };
  }, [conversationId, conversation]);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ block: "end" });
  }, [messages, isLoading]);

  const isOnline = participant
    ? onlineUserIds.includes(participant._id)
    : false;

  return (
    <div className="flex h-full flex-col">
      <ChatHeader
        participant={{ ...participant, lastSeen: participantLastSeen }}
        isOnline={isOnline}
        onOpenMenu={openMobileSidebar}
      />

      <div className="flex-1 overflow-y-auto bg-[radial-gradient(circle_at_1px_1px,theme(colors.ink.faint/0.06)_1px,transparent_0)] bg-[size:18px_18px] dark:bg-[radial-gradient(circle_at_1px_1px,theme(colors.white/0.04)_1px,transparent_0)]">
        {isLoading ? (
          <ChatSkeleton />
        ) : messages.length === 0 ? (
          <EmptyConversation participantName={participant?.name} />
        ) : (
          <div className="flex flex-col gap-2.5 p-4">
            {messages.map((message) => (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={
                  String(message.sender?._id ?? message.sender) ===
                  String(user?._id ?? user?.id)
                }
              />
            ))}
            {isPeerTyping && <TypingIndicator name={participant?.name} />}
            <div ref={scrollAnchorRef} />
          </div>
        )}
      </div>

      <MessageComposer
        conversationId={conversationId}
        onMessageSent={(message) => {
          setMessages((prev) => {
            const exists = prev.some(
              (item) => String(item._id) === String(message._id),
            );

            return exists ? prev : [...prev, message];
          });

          onSidebarMessageSent?.(message, conversationId);
        }}
      />
    </div>
  );
}

function EmptyConversation({ participantName }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
      <p className="text-sm font-medium text-ink-soft dark:text-ink-inverted/80">
        {participantName
          ? `Say hi to ${participantName.split(" ")[0]}`
          : "No messages yet"}
      </p>
      <p className="text-xs text-ink-faint">
        Your conversation history will appear here.
      </p>
    </div>
  );
}
