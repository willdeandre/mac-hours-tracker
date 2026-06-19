"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchEntries } from "./data";
import { isSupabaseConfigured } from "./supabase";
import type { Entry } from "./types";

export interface UseEntriesResult {
  entries: Entry[];
  loading: boolean;
  error: string | null;
  configured: boolean;
  reload: () => Promise<void>;
}

export function useEntries(): UseEntriesResult {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEntries();
      setEntries(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load entries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { entries, loading, error, configured: isSupabaseConfigured, reload };
}
