import { auth, db } from "@/services/firebase";
import { Profile } from "@/types/profile";
import {
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

export async function signUp(
  email: string,
  password: string,
  username: string,
) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  const profile: Profile = {
    uid: user.uid,
    username: username.trim().toLowerCase(),
    avatarUrl: "",
    bio: "",
  };
  await setDoc(doc(db, "users", user.uid), {
    ...profile,
    createdAt: serverTimestamp(),
  });
  return profile;
}

export const signIn = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export const signOut = () => fbSignOut(auth);

export async function getProfile(uid: string): Promise<Profile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data() as Profile) : null;
}
