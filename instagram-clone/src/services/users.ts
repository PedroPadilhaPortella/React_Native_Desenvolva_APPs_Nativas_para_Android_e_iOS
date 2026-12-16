import { db } from "@/services/firebase";
import { Profile } from "@/types/profile";
import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";

export type GridPost = { id: string; imageUrl: string };

export async function getUserPosts(uid: string) {
  const base = collection(db, "posts");
  const [snap, count] = await Promise.all([
    getDocs(
      query(
        base,
        where("uid", "==", uid),
        orderBy("createdAt", "desc"),
        limit(60),
      ),
    ),
    getCountFromServer(query(base, where("uid", "==", uid))),
  ]);
  const posts: GridPost[] = snap.docs.map((d) => ({
    id: d.id,
    imageUrl: d.data().imageUrl,
  }));
  return { posts, count: count.data().count };
}

export async function updateProfile(
  uid: string,
  data: Partial<Pick<Profile, "username" | "bio" | "avatarUrl">>,
) {
  await updateDoc(doc(db, "users", uid), data);
}

export async function getUser(uid: string): Promise<Profile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? ({ ...snap.data(), uid: snap.id } as Profile) : null;
}

export async function searchUsers(term: string): Promise<Profile[]> {
  const t = term.trim().toLowerCase();
  if (!t) return [];

  const q = query(
    collection(db, "users"),
    where("username", ">=", t),
    where("username", "<=", t + "\uf8ff"),
    orderBy("username"),
    limit(20),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ ...d.data(), uid: d.id }) as Profile);
}
