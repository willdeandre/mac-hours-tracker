export type EntryStatus = "logged" | "scheduled";

export interface Entry {
  id: string;
  entry_date: string; // "YYYY-MM-DD"
  category: string;
  activity: string;
  hours: number;
  is_group: boolean;
  is_supervision: boolean;
  notes: string;
  status: EntryStatus;
  created_at?: string;
}

// Shape used when creating a new entry (id/created_at assigned by the DB).
export type NewEntry = Omit<Entry, "id" | "created_at">;
