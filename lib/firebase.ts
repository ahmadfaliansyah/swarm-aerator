import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getDatabase, type Database } from "firebase/database";

// Nilai diisi lewat file .env.local (lihat .env.example).
// process.env.NEXT_PUBLIC_* harus ditulis persis begini agar terbaca oleh Next.js.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const DEVICE_ID = process.env.NEXT_PUBLIC_DEVICE_ID || "swarm01";

/** Controller dianggap offline bila last_seen lebih lama dari ambang ini (detik). */
export const ONLINE_THRESHOLD_SEC = Number(process.env.NEXT_PUBLIC_ONLINE_THRESHOLD_SEC || 60);

/** false = aplikasi berjalan dalam MODE DEMO (data simulasi, login simulasi). */
export const isFirebaseConfigured = Boolean(config.apiKey && config.databaseURL && config.projectId);

let cached: { app: FirebaseApp; auth: Auth; db: Database } | null = null;

export function getFirebase() {
  if (!isFirebaseConfigured) return null;
  if (!cached) {
    const app = getApps().length ? getApp() : initializeApp(config);
    cached = { app, auth: getAuth(app), db: getDatabase(app) };
  }
  return cached;
}
