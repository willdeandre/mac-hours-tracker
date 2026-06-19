"use client";

import { useMemo, useState } from "react";
import EntryForm from "@/components/EntryForm";
import Modal from "@/components/Modal";
import SetupNotice from "@/components/SetupNotice";
import ExportButton from "@/components/ExportButton";
import { useEntries } from "@/lib/useEntries";
import { addEntry, updateEntry, deleteEntry } from "@/lib/data";
import {
  startOfWeek,
  weekDays,
  addDays,
  formatWeekRange,
  weekdayShort,
  dayOfMonth,
  isToday,
  isFuture,
  todayISO,
} from "@/lib/dates";
import type { Entry, NewEntry } from "@/lib/types";

type ModalState =
  | { mode: "add"; date: string }
  | { mode: "edit"; entry: Entry }
  | null;

export default function CalendarPage() {
  const { entries, loading, error, configured, reload } = useEntries();
  const [weekStart, setWeekStart] = useState<string>(() => startOfWeek(todayISO()));
  const [modal, setModal] = useState<ModalState>(null);

  const byDate = useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const e of entries) {
      const arr = map.get(e.entry_date) ?? [];
      arr.push(e);
      map.set(e.entry_date, arr);
    }
    return map;
  }, [entries]);

  if (!configured) {
    return (
      <div className="space-y-6">
        <Header />
        <SetupNotice />
      </div>
    );
  }

  const days = weekDays(weekStart);
  const isThisWeek = weekStart === startOfWeek(todayISO());

  async function handleAdd(entry: NewEntry) {
    await addEntry(entry);
    await reload();
    setModal(null);
  }

  async function handleUpdate(id: string, entry: NewEntry) {
    await updateEntry(id, entry);
    await reload();
    setModal(null);
  }

  async function handleDelete(id: string) {
    await deleteEntry(id);
    await reload();
    setModal(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Header />
        <ExportButton entries={entries} />
      </div>

      {/* Week navigation */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => setWeekStart((w) => addDays(w, -7))}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
        >
          <Chevron dir="left" /> Prev
        </button>

        <div className="text-center">
          <div className="text-sm font-semibold text-slate-900">
            {formatWeekRange(weekStart)}
          </div>
          {!isThisWeek && (
            <button
              onClick={() => setWeekStart(startOfWeek(todayISO()))}
              className="text-xs font-medium text-brand hover:underline"
            >
              Jump to this week
            </button>
          )}
          {isThisWeek && (
            <div className="text-xs font-medium text-slate-400">This week</div>
          )}
        </div>

        <button
          onClick={() => setWeekStart((w) => addDays(w, 7))}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
        >
          Next <Chevron dir="right" />
        </button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Week grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {days.map((day) => (
          <DayCard
            key={day}
            date={day}
            entries={(byDate.get(day) ?? []).slice().sort(sortEntries)}
            loading={loading}
            onAdd={() => setModal({ mode: "add", date: day })}
            onSelect={(entry) => setModal({ mode: "edit", entry })}
          />
        ))}
      </div>

      {/* Add / edit modal */}
      {modal?.mode === "add" && (
        <Modal
          title={
            isFuture(modal.date)
              ? "Schedule something"
              : "Log hours"
          }
          onClose={() => setModal(null)}
        >
          <EntryForm
            initial={{ entry_date: modal.date }}
            lockDate
            submitLabel={isFuture(modal.date) ? "Add to schedule" : "Log hours"}
            onSubmit={handleAdd}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {modal?.mode === "edit" && (
        <Modal
          title={isFuture(modal.entry.entry_date) ? "Edit scheduled item" : "Edit entry"}
          onClose={() => setModal(null)}
        >
          <EntryEditor
            entry={modal.entry}
            onSave={(e) => handleUpdate(modal.entry.id, e)}
            onDelete={() => handleDelete(modal.entry.id)}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}

function DayCard({
  date,
  entries,
  loading,
  onAdd,
  onSelect,
}: {
  date: string;
  entries: Entry[];
  loading: boolean;
  onAdd: () => void;
  onSelect: (e: Entry) => void;
}) {
  const today = isToday(date);
  const future = isFuture(date);
  // All entries in a day share its date, so the whole day is either completed
  // (today/past) or scheduled (future).
  const dayHours = entries.reduce((s, e) => s + (Number(e.hours) || 0), 0);

  return (
    <div
      className={`flex min-h-[150px] flex-col rounded-2xl border bg-white p-3 shadow-sm ${
        today ? "border-brand ring-1 ring-brand/30" : "border-slate-200"
      }`}
    >
      <div className="mb-2 flex items-center justify-between">
        <div>
          <div className={`text-xs font-semibold uppercase ${today ? "text-brand" : "text-slate-400"}`}>
            {weekdayShort(date)}
          </div>
          <div className={`text-lg font-bold leading-none ${today ? "text-brand" : "text-slate-800"}`}>
            {dayOfMonth(date)}
          </div>
        </div>
        {dayHours > 0 && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              future ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600"
            }`}
          >
            {dayHours % 1 === 0 ? dayHours : dayHours.toFixed(1)} hr
          </span>
        )}
      </div>

      <div className="flex-1 space-y-1.5">
        {loading ? (
          <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
        ) : (
          entries.map((e) => <EntryChip key={e.id} entry={e} onClick={() => onSelect(e)} />)
        )}
      </div>

      <button
        onClick={onAdd}
        className="mt-2 w-full rounded-lg border border-dashed border-slate-300 py-1.5 text-xs font-medium text-slate-500 transition hover:border-brand hover:bg-brand/5 hover:text-brand"
      >
        {future ? "+ Schedule" : "+ Add"}
      </button>
    </div>
  );
}

function EntryChip({ entry, onClick }: { entry: Entry; onClick: () => void }) {
  const scheduled = isFuture(entry.entry_date);
  return (
    <button
      onClick={onClick}
      className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
        scheduled
          ? "border border-dashed border-indigo-300 bg-indigo-50/60 text-indigo-700 hover:bg-indigo-50"
          : "bg-slate-50 text-slate-700 hover:bg-slate-100"
      }`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="font-semibold">
          {entry.hours % 1 === 0 ? entry.hours : entry.hours.toFixed(1)} hr
        </span>
        {scheduled && (
          <span className="rounded bg-indigo-100 px-1 text-[10px] font-bold uppercase text-indigo-600">
            Plan
          </span>
        )}
      </div>
      <div className="truncate font-medium">{entry.activity || entry.category}</div>
      {entry.notes && (
        <div className="mt-0.5 line-clamp-3 text-[11px] font-normal leading-snug opacity-80">
          {entry.notes}
        </div>
      )}
    </button>
  );
}

function EntryEditor({
  entry,
  onSave,
  onDelete,
  onCancel,
}: {
  entry: Entry;
  onSave: (e: NewEntry) => Promise<void>;
  onDelete: () => Promise<void>;
  onCancel: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const scheduled = isFuture(entry.entry_date);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <EntryForm
        initial={entry}
        submitLabel="Save changes"
        onSubmit={onSave}
        onCancel={onCancel}
      />

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <button
          onClick={() => run(onDelete)}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-60"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13" />
          </svg>
          {scheduled ? "Cancel plan" : "Remove (un-submit)"}
        </button>
      </div>
    </div>
  );
}

function Header() {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Calendar</h1>
      <p className="text-sm text-slate-500">
        One week at a time, Monday to Sunday. Look back at past work or schedule ahead.
      </p>
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={dir === "left" ? "M15 18l-6-6 6-6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}

// Within a day, keep entries in the order they were added.
function sortEntries(a: Entry, b: Entry): number {
  return (a.created_at ?? "").localeCompare(b.created_at ?? "");
}
