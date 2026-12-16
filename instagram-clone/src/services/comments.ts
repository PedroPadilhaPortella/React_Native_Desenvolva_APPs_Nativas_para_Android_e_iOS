import { db } from "@/services/firebase";
import { Comment } from "@/types/post";
import {
  collection,
  doc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";

export type Author = { uid: string; username: string; avatarUrl: string };

export async function getComments(postId: string): Promise<Comment[]> {
  const q = query(
    collection(db, "posts", postId, "comments"),
    orderBy("createdAt", "desc"),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      uid: data.uid,
      username: data.username,
      avatarUrl: data.avatarUrl,
      text: data.text,
      likesCount: data.likesCount ?? 0,
      createdAt:
        data.createdAt?.toDate().toISOString() ?? new Date().toISOString(),
    };
  });
}

export async function addComment(postId: string, text: string, author: Author) {
  const postRef = doc(db, "posts", postId);
  const commentRef = doc(collection(postRef, "comments"));

  const batch = writeBatch(db);
  batch.set(commentRef, {
    ...author,
    text,
    likesCount: 0,
    createdAt: serverTimestamp(),
  });
  batch.update(postRef, { commentsCount: increment(1) });
  await batch.commit();
}

export async function deleteComment(postId: string, commentId: string) {
  const postRef = doc(db, "posts", postId);
  const commentRef = doc(postRef, "comments", commentId);

  const batch = writeBatch(db);
  batch.delete(commentRef);
  batch.update(postRef, { commentsCount: increment(-1) });
  await batch.commit();
}
