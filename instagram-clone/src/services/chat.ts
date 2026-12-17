import { db } from "@/services/firebase";
import {
    collection,
    doc,
    increment,
    serverTimestamp,
    updateDoc,
    writeBatch,
} from "firebase/firestore";

export const getConvId = (a: string, b: string) => [a, b].sort().join("_");

export async function sendMessage(
  convId: string,
  me: string,
  other: string,
  text: string,
) {
  const convRef = doc(db, "conversations", convId);
  const msgRef = doc(collection(convRef, "messages"));

  const batch = writeBatch(db);

  batch.set(
    convRef,
    {
      participants: [me, other].sort(),
      lastMessage: text.slice(0, 200),
      lastMessageAt: serverTimestamp(),
      unread: { [other]: increment(1), [me]: 0 },
    },
    { merge: true },
  );

  batch.set(msgRef, { senderUid: me, text, createdAt: serverTimestamp() });

  await batch.commit();
}

export const markRead = (convId: string, me: string) =>
  updateDoc(doc(db, "conversations", convId), { [`unread.${me}`]: 0 });
