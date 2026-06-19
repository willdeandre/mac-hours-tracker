"use client";

import { useState } from "react";
import Link from "next/link";
import EntryForm from "@/components/EntryForm";
import SetupNotice from "@/components/SetupNotice";
import { addEntry, deleteEntry } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase";
import { formatLong } from "@/lib/dates";
import type { Entry, NewEntry } from "@/lib/types";

export default function IntakePage() {
  const [justAdded, setJustAdded] = useState<Entry | null>(null);
  const [undoing, setUndoing] = useState(false);
  // Bumping this key remounts EntryForm so it resets to a fresh blank form.
  const [formKey, setFormKey] = useState(0);

  if (!isSupabaseConfigured) {
    return (
      <div className="space-y-6">
        <Header />
        <SetupNotice />
      </div>
    );
  }

  async function handleSubmit(entry: NewEntry) {
    const saved = await addEntry(entry);
    setJustAdded(saved);
    setFormKey((k) => k + 1);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleUndo() {
    if (!justAdded) return;
    setUndoing(true);
    try {
      await deleteEntry(justAdded.id);
      setJustAdded(null);
    } finally {
      setUndoing(false);
    }
  }

  return (
    <div className="space-y-6">
      <Header />

      {justAdded && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800">
          <div className="text-sm">
            <span className="font-semibold">Saved!</span> {justAdded.hours} hr ·{" "}
            {justAdded.category}
            {justAdded.activity ? ` · ${justAdded.activity}` : ""} on{" "}
            {formatLong(justAdded.entry_date)}.
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleUndo}
              disabled={undoing}
              className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
            >
              {undoing ? "Undoing…" : "Undo"}
            </button>
            <Link
              href="/"
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
            >
              View dashboard
            </Link>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <EntryForm
          key={formKey}
          submitLabel="Log these hours"
          onSubmit={handleSubmit}
        />
      </div>

      <p className="text-center text-xs text-slate-400">
        Made a mistake? You can also edit or remove any entry from the{" "}
        <Link href="/calendar" className="font-medium text-brand hover:underline">
          calendar
        </Link>
        .
      </p>
    </div>
  );
}

function Header() {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Log Hours</h1>
      <p className="text-sm text-slate-500">
        Record what you worked on. It updates your dashboard and calendar instantly.
      </p>
    </div>
  );
}
