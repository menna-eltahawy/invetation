// طبقة البيانات: لو Firebase متظبط تستخدمه، ولو لأ تشتغل في "وضع التجربة" (localStorage)
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

const env = import.meta.env;
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const isDemo = !firebaseConfig.apiKey || !firebaseConfig.projectId;

let db = null;
let auth = null;
if (!isDemo) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
}

const DEMO_KEY = "demo_rsvps_v1";
const demoListeners = new Set();
const readDemo = () => {
  try {
    return JSON.parse(localStorage.getItem(DEMO_KEY) || "[]");
  } catch {
    return [];
  }
};

// حفظ رد ضيف
export async function saveRsvp({ name, attending, guests, lang }) {
  const clean = {
    name: String(name).trim().slice(0, 79),
    attending: !!attending,
    guests: attending ? Math.min(Math.max(parseInt(guests, 10) || 1, 1), 10) : 0,
    lang,
  };
  if (isDemo) {
    const all = readDemo();
    all.push({ id: String(Date.now()), ...clean, createdAtMs: Date.now() });
    localStorage.setItem(DEMO_KEY, JSON.stringify(all));
    demoListeners.forEach((fn) => fn());
    return;
  }
  await addDoc(collection(db, "rsvps"), { ...clean, createdAt: serverTimestamp() });
}

// متابعة الردود لحظيًا (للأدمن)
export function subscribeRsvps(callback, onError) {
  if (isDemo) {
    const push = () => callback(readDemo().sort((a, b) => b.createdAtMs - a.createdAtMs));
    demoListeners.add(push);
    push();
    return () => demoListeners.delete(push);
  }
  const q = query(collection(db, "rsvps"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) =>
      callback(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            createdAtMs: data.createdAt ? data.createdAt.toMillis() : Date.now(),
          };
        })
      ),
    onError
  );
}

export const adminLogin = (email, password) => signInWithEmailAndPassword(auth, email, password);
export const adminLogout = () => signOut(auth);
export const onAdminAuth = (cb) => onAuthStateChanged(auth, cb);

export function clearDemoData() {
  localStorage.removeItem(DEMO_KEY);
  demoListeners.forEach((fn) => fn());
}
