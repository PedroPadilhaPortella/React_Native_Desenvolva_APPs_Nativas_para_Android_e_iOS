import { useAuth } from "@/providers/AuthProvider";
import { db } from "@/services/firebase";
import { Conversation } from "@/types/chat";
import {
  collection,
  DocumentData,
  onSnapshot,
  query,
  QueryDocumentSnapshot,
  where,
} from "firebase/firestore";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Ctx = {
  conversations: Conversation[];
  loading: boolean;
  unreadCount: number;
};
const ChatContext = createContext<Ctx>({
  conversations: [],
  loading: true,
  unreadCount: 0,
});

function toConversation(d: QueryDocumentSnapshot<DocumentData>): Conversation {
  const data = d.data({ serverTimestamps: "estimate" });
  return {
    id: d.id,
    participants: data.participants ?? [],
    lastMessage: data.lastMessage ?? "",
    lastMessageAt:
      data.lastMessageAt?.toDate().toISOString() ?? new Date().toISOString(),
    unread: data.unread ?? {},
  };
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setConversations([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "conversations"),
      where("participants", "array-contains", user.uid),
    );

    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map(toConversation)
          .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
        setConversations(list);
        setLoading(false);
      },
      (err) => {
        console.error("conversations:", err);
        setLoading(false);
      },
    );
  }, [user?.uid]);

  const unreadCount = useMemo(
    () =>
      conversations.filter((c) => (c.unread?.[user?.uid ?? ""] ?? 0) > 0)
        .length,
    [conversations, user?.uid],
  );

  return (
    <ChatContext.Provider value={{ conversations, loading, unreadCount }}>
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => useContext(ChatContext);
