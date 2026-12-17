import { db } from "@/services/firebase";
import { Message } from "@/types/chat";
import {
    collection,
    limit,
    onSnapshot,
    orderBy,
    query,
} from "firebase/firestore";
import { useEffect, useState } from "react";

export function useMessages(convId?: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!convId) return;
    const q = query(
      collection(db, "conversations", convId, "messages"),
      orderBy("createdAt", "desc"),
      limit(50),
    );
    return onSnapshot(
      q,
      (snap) => {
        setMessages(
          snap.docs.map((d) => {
            const data = d.data({ serverTimestamps: "estimate" });
            return {
              id: d.id,
              senderUid: data.senderUid,
              text: data.text,
              createdAt:
                data.createdAt?.toDate().toISOString() ??
                new Date().toISOString(),
            };
          }),
        );
        setLoading(false);
      },
      (err) => {
        console.warn("messages:", err);
        setLoading(false);
      },
    );
  }, [convId]);

  return { messages, loading };
}
