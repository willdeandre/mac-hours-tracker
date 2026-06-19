"use client";

import { createContext, useContext, useEffect, useState } from "react";

// Front-end-only gate. NOTE: this is NOT real security — the password ships in the
// browser bundle and the database is still reachable with the public key. It just
// keeps the app from being casually viewable. For real protection, use Supabase Auth.
const PASSWORD = process.env.NEXT_PUBLIC_APP_PASSWORD || "tulsa";
const STORAGE_KEY = "ht_unlocked_v1";

interface LockState {
  ready: boolean; // becomes true after we've read localStorage (avoids SSR flash)
  unlocked: boolean;
  unlock: (pw: string) => boolean;
  lock: () => void;
}

const LockContext = createContext<LockState>({
  ready: false,
  unlocked: false,
  unlock: () => false,
  lock: () => {},
});

export function LockProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") setUnlocked(true);
    } catch {}
    setReady(true);
  }, []);

  function unlock(pw: string): boolean {
    if (pw === PASSWORD) {
      setUnlocked(true);
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {}
      return true;
    }
    return false;
  }

  function lock() {
    setUnlocked(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  return (
    <LockContext.Provider value={{ ready, unlocked, unlock, lock }}>
      {children}
    </LockContext.Provider>
  );
}

export const useLock = () => useContext(LockContext);
