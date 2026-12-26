"use client";

import { FirebaseApp, getApps, initializeApp } from "firebase/app";
import {
  Auth,
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  Firestore,
  addDoc,
  collection,
  doc,
  getDoc,
  getFirestore,
  setDoc,
} from "firebase/firestore";
import type { PersistedState } from "./types";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

function getClientFirebase(): { app: FirebaseApp; auth: Auth; db: Firestore } | null {
  if (typeof window === "undefined" || !isFirebaseConfigured()) return null;
  try {
    if (!appInstance) {
      appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    }
    if (!authInstance) authInstance = getAuth(appInstance);
    if (!dbInstance) dbInstance = getFirestore(appInstance);
    return { app: appInstance, auth: authInstance, db: dbInstance };
  } catch {
    return null;
  }
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  const fb = getClientFirebase();
  if (!fb) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(fb.auth, callback);
}

export async function signInWithGoogleOptional(): Promise<User | null> {
  const fb = getClientFirebase();
  if (!fb) return null;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const cred = await signInWithPopup(fb.auth, provider);
  return cred.user;
}

export async function signOutOptional(): Promise<void> {
  const fb = getClientFirebase();
  if (!fb) return;
  await signOut(fb.auth);
}

export async function loadCloudSyncState(uid: string): Promise<Partial<PersistedState> | null> {
  const fb = getClientFirebase();
  if (!fb) return null;
  try {
    const snap = await getDoc(doc(fb.db, "users", uid, "sadhana", "state"));
    if (!snap.exists()) return null;
    return snap.data() as Partial<PersistedState>;
  } catch {
    return null;
  }
}

export async function saveCloudSyncState(uid: string, state: PersistedState): Promise<boolean> {
  const fb = getClientFirebase();
  if (!fb) return false;
  try {
    await setDoc(
      doc(fb.db, "users", uid, "sadhana", "state"),
      {
        ...state,
        updatedAt: Date.now(),
      },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

export interface PublicAppMeta {
  announcementHi?: string;
  announcementEn?: string;
  featuredNameId?: number;
}

export async function loadPublicContentMeta(): Promise<PublicAppMeta | null> {
  const fb = getClientFirebase();
  if (!fb) return null;
  try {
    const snap = await getDoc(doc(fb.db, "public_content", "app_meta"));
    if (!snap.exists()) return null;
    return snap.data() as PublicAppMeta;
  } catch {
    return null;
  }
}

export type FeedbackCategory = "Correction / Mistake" | "Suggestion" | "Note";

export async function submitSevaFeedback(payload: {
  name: string;
  category: FeedbackCategory;
  message: string;
}): Promise<boolean> {
  const fb = getClientFirebase();
  if (!fb) return false;
  const cleanMessage = payload.message.trim().slice(0, 1000);
  if (cleanMessage.length < 3) return false;
  try {
    await addDoc(collection(fb.db, "feedback"), {
      name: payload.name.trim().slice(0, 80),
      category: payload.category,
      message: cleanMessage,
      createdAt: Date.now(),
    });
    return true;
  } catch {
    return false;
  }
}
