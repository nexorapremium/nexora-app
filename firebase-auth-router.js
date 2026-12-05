import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

export const FIREBASE_CONFIG = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "your-nexora-app.firebaseapp.com",
  projectId: "your-nexora-app",
  storageBucket: "your-nexora-app.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:000000000000"
};

export const isFirebaseConfigured = FIREBASE_CONFIG.apiKey !== "YOUR_FIREBASE_API_KEY";

const firebaseApp = isFirebaseConfigured ? initializeApp(FIREBASE_CONFIG) : null;
export const auth = firebaseApp ? getAuth(firebaseApp) : null;
export const db = firebaseApp ? getFirestore(firebaseApp) : null;

export async function resolveUserRole(firebaseUser, requestedSignupRole = "customer") {
  if (!db) return { uid: firebaseUser.uid, email: firebaseUser.email, role: requestedSignupRole };
  const userRef = doc(db, "users", firebaseUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const data = snap.data();
    return { uid: firebaseUser.uid, email: firebaseUser.email, role: data.role || "customer" };
  }

  const safeRole = requestedSignupRole === "seller" ? "seller" : "customer";
  await setDoc(userRef, {
    email: firebaseUser.email,
    role: safeRole,
    createdAt: serverTimestamp()
  });

  return { uid: firebaseUser.uid, email: firebaseUser.email, role: safeRole };
}

export async function registerWithRole(email, password, role = "customer") {
  const safeRole = role === "seller" ? "seller" : "customer";
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, "users", cred.user.uid), {
    email: cred.user.email,
    role: safeRole,
    createdAt: serverTimestamp()
  });
  return { uid: cred.user.uid, email: cred.user.email, role: safeRole };
}

export async function loginWithEmail(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return resolveUserRole(cred.user);
}

export async function logoutUser() {
  if (auth) await signOut(auth);
}

export function watchAuthAndRoute(onResolved) {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      onResolved(null);
      return;
    }
    try {
      const profile = await resolveUserRole(firebaseUser);
      onResolved(profile);
    } catch {
      onResolved({ uid: firebaseUser.uid, email: firebaseUser.email, role: "customer" });
    }
  });
}
