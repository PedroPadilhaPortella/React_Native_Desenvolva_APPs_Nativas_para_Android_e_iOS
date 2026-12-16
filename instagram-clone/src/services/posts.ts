import { auth, db } from "@/services/firebase";
import { Post } from "@/types/post";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  QueryDocumentSnapshot,
  serverTimestamp,
  startAfter,
  writeBatch,
} from "firebase/firestore";
import { Author } from "./comments";

const PAGE_SIZE = 10;

export type FeedPage = {
  posts: Post[];
  cursor: QueryDocumentSnapshot<DocumentData> | null;
};

function toPost(
  d: QueryDocumentSnapshot<DocumentData>,
  likedByMe: boolean,
): Post {
  const data = d.data();
  return {
    id: d.id,
    uid: data.uid,
    username: data.username ?? "",
    avatarUrl: data.avatarUrl ?? "",
    imageUrl: data.imageUrl ?? "",
    caption: data.caption ?? "",
    likesCount: data.likesCount ?? 0,
    commentsCount: data.commentsCount ?? 0,
    likedByMe,
    createdAt:
      data.createdAt?.toDate().toISOString() ?? new Date().toISOString(),
    aspectRatio: data.aspectRatio,
  };
}

export async function getFeed(
  cursor?: QueryDocumentSnapshot<DocumentData> | null,
): Promise<FeedPage> {
  const col = collection(db, "posts");
  const q = cursor
    ? query(
        col,
        orderBy("createdAt", "desc"),
        startAfter(cursor),
        limit(PAGE_SIZE),
      )
    : query(col, orderBy("createdAt", "desc"), limit(PAGE_SIZE));

  const snap = await getDocs(q);

  const uid = auth.currentUser?.uid;
  const liked = await Promise.all(
    snap.docs.map((d) =>
      uid
        ? getDoc(doc(db, "posts", d.id, "likes", uid))
        : Promise.resolve(null),
    ),
  );

  return {
    posts: snap.docs.map((d, i) => toPost(d, liked[i]?.exists() ?? false)),
    cursor:
      snap.docs.length === PAGE_SIZE ? snap.docs[snap.docs.length - 1] : null,
  };
}

export async function getPost(id: string): Promise<Post | null> {
  const snap = await getDoc(doc(db, "posts", id));
  if (!snap.exists()) return null;
  const uid = auth.currentUser?.uid;
  const liked = uid
    ? (await getDoc(doc(db, "posts", id, "likes", uid))).exists()
    : false;
  return toPost(snap as QueryDocumentSnapshot<DocumentData>, liked);
}

export async function createPost(
  imageUrl: string,
  caption: string,
  author: Author,
  aspectRatio: number,
) {
  await addDoc(collection(db, "posts"), {
    uid: author.uid,
    username: author.username,
    avatarUrl: author.avatarUrl,
    imageUrl,
    caption: caption.trim(),
    likesCount: 0,
    commentsCount: 0,
    createdAt: serverTimestamp(),
    aspectRatio,
  });
}

export async function deletePost(postId: string) {
  const postRef = doc(db, "posts", postId);

  for (const sub of ["comments", "likes"]) {
    const snap = await getDocs(collection(postRef, sub));
    for (let i = 0; i < snap.docs.length; i += 400) {
      const batch = writeBatch(db);
      snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  }

  await deleteDoc(postRef);
}
