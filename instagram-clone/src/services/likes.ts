import { db } from "@/services/firebase";
import { doc, increment, writeBatch } from "firebase/firestore";

export async function setLike(postId: string, uid: string, like: boolean) {
  const postRef = doc(db, "posts", postId);
  const likeRef = doc(db, "posts", postId, "likes", uid);

  const batch = writeBatch(db);
  if (like) {
    batch.set(likeRef, { uid });
    batch.update(postRef, { likesCount: increment(1) });
  } else {
    batch.delete(likeRef);
    batch.update(postRef, { likesCount: increment(-1) });
  }
  await batch.commit();
}
