import { getSupabase, ENTRIES_TABLE } from "./supabase";
import type { Entry, NewEntry } from "./types";

export async function fetchEntries(): Promise<Entry[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from(ENTRIES_TABLE)
    .select("*")
    .order("entry_date", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Entry[];
}

export async function addEntry(entry: NewEntry): Promise<Entry> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from(ENTRIES_TABLE)
    .insert(entry)
    .select()
    .single();
  if (error) throw error;
  return data as Entry;
}

export async function updateEntry(
  id: string,
  patch: Partial<NewEntry>
): Promise<Entry> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from(ENTRIES_TABLE)
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Entry;
}

export async function deleteEntry(id: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from(ENTRIES_TABLE).delete().eq("id", id);
  if (error) throw error;
}
