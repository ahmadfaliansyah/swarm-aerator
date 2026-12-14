"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirebase, isFirebaseConfigured } from "@/lib/firebase";

export interface AppUser {
  uid: string;
  email: string | null;
}

interface AuthCtx {
  user: AppUser | null;
  loading: boolean;
  demo: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);
const DEMO_KEY = "swarm_demo_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fb = getFirebase();
    if (!fb) {
      // MODE DEMO: sesi disimpan di sessionStorage saja.
      try {
        const raw = sessionStorage.getItem(DEMO_KEY);
        setUser(raw ? (JSON.parse(raw) as AppUser) : null);
      } catch {
        setUser(null);
      }
      setLoading(false);
      return;
    }
    return onAuthStateChanged(fb.auth, (u) => {
      setUser(u ? { uid: u.uid, email: u.email } : null);
      setLoading(false);
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const fb = getFirebase();
    if (!fb) {
      const u = { uid: "demo", email };
      sessionStorage.setItem(DEMO_KEY, JSON.stringify(u));
      setUser(u);
      return;
    }
    await signInWithEmailAndPassword(fb.auth, email, password);
  }, []);

  const logout = useCallback(async () => {
    const fb = getFirebase();
    if (!fb) {
      sessionStorage.removeItem(DEMO_KEY);
      setUser(null);
      return;
    }
    await signOut(fb.auth);
  }, []);

  const value = useMemo(
    () => ({ user, loading, demo: !isFirebaseConfigured, login, logout }),
    [user, loading, login, logout],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  return c;
}
