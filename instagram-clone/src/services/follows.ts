import { db } from "@/services/firebase";
import {
    doc,
    getDoc,
    increment,
    serverTimestamp,
    writeBatch,
} from "firebase/firestore";

export async function isFollowing(me: string, target: string) {
  const snap = await getDoc(doc(db, "users", me, "following", target));
  return snap.exists();
}

export async function setFollow(me: string, target: string, follow: boolean) {
  const followerRef = doc(db, "users", target, "followers", me);
  const followingRef = doc(db, "users", me, "following", target);
  const targetRef = doc(db, "users", target);
  const meRef = doc(db, "users", me);

  const batch = writeBatch(db);
  if (follow) {
    batch.set(followerRef, { uid: me, createdAt: serverTimestamp() });
    batch.set(followingRef, { uid: target, createdAt: serverTimestamp() });
    batch.update(targetRef, { followersCount: increment(1) });
    batch.update(meRef, { followingCount: increment(1) });
  } else {
    batch.delete(followerRef);
    batch.delete(followingRef);
    batch.update(targetRef, { followersCount: increment(-1) });
    batch.update(meRef, { followingCount: increment(-1) });
  }
  await batch.commit();
}
