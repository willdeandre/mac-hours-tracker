"use client";

import { useState } from "react";
import Bubble from "./Bubble";
import { ACTIVITIES, CATEGORIES, HOUR_PRESETS, GOALS } from "@/lib/goals";
import { todayISO, isFuture } from "@/lib/dates";
import type { NewEntry } from "@/lib/types";

function categoryAccent(category: string): string | undefined {
  return GOALS.find((g) => g.category === category)?.accent;
}

interface Props {
  initial?: Partial<NewEntry>;
  submitLabel: string;
  onSubmit: (entry: NewEntry) => Promise<void>;
  onCancel?: () => void;
  lockDate?: boolean;
}

export default function EntryForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  lockDate = false,
}: Props) {
  const [date, setDate] = useState(initial?.entry_date ?? todayISO());

  const presetMatch =
    initial?.hours != null && HOUR_PRESETS.includes(initial.hours)
      ? initial.hours
      : null;
  const [hoursPreset, setHoursPreset] = useState<number | "other" | null>(
    initial?.hours != null ? (presetMatch ?? "other") : null
  );
  const [hoursOther, setHoursOther] = useState(
    initial?.hours != null && presetMatch == null ? String(initial.hours) : ""
  );

  const initCatOther =
    initial?.category != null && !CATEGORIES.includes(initial.category);
  const [category, setCategory] = useState(initial?.category ?? "");
  const [categoryOther, setCategoryOther] = useState(initCatOther);

  const initActOther =
    initial?.activity != null &&
    initial.activity !== "" &&
    !ACTIVITIES.includes(initial.activity);
  const [activity, setActivity] = useState(initial?.activity ?? "");
  const [activityOther, setActivityOther] = useState(initActOther);

  const [notes, setNotes] = useState(initial?.notes ?? "");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resolvedHours =
    hoursPreset === "other"
      ? parseFloat(hoursOther)
      : typeof hoursPreset === "number"
      ? hoursPreset
      : NaN;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!date) return setError("Please pick a date.");
    if (!Number.isFinite(resolvedHours) || resolvedHours <= 0)
      return setError("Please enter a number of hours greater than 0.");
    if (!category.trim()) return setError("Please choose a category.");

    const entry: NewEntry = {
      entry_date: date,
      hours: resolvedHours,
      category: category.trim(),
      activity: activity.trim(),
      is_group: false,
      is_supervision: false,
      notes: notes.trim(),
      // Stored status follows the date: future = scheduled, today/past = logged.
      // (Display everywhere is derived from the date, so this is just a snapshot.)
      status: isFuture(date) ? "scheduled" : "logged",
    };

    setSubmitting(true);
    try {
      await onSubmit(entry);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong saving this.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Date */}
      <Field label="Date" hint={lockDate ? undefined : "Defaults to today — change it if needed."}>
        <input
          type="date"
          value={date}
          disabled={lockDate}
          onChange={(e) => setDate(e.target.value)}
          className="w-full max-w-xs rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-slate-100"
        />
        {date && (
          <span
            className={`ml-3 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
              isFuture(date)
                ? "bg-indigo-100 text-indigo-700"
                : "bg-emerald-100 text-emerald-700"
            }`}
          >
            {isFuture(date) ? "Scheduled (after today)" : "Counts as completed"}
          </span>
        )}
      </Field>

      {/* Hours */}
      <Field label="Hours">
        <div className="flex flex-wrap gap-2">
          {HOUR_PRESETS.map((h) => (
            <Bubble
              key={h}
              selected={hoursPreset === h}
              onClick={() => {
                setHoursPreset(h);
                setHoursOther("");
              }}
            >
              {h}
            </Bubble>
          ))}
          <Bubble selected={hoursPreset === "other"} onClick={() => setHoursPreset("other")}>
            Other
          </Bubble>
        </div>
        {hoursPreset === "other" && (
          <input
            type="number"
            step="0.25"
            min="0"
            inputMode="decimal"
            autoFocus
            value={hoursOther}
            onChange={(e) => setHoursOther(e.target.value)}
            placeholder="e.g. 2.5"
            className="mt-3 w-40 rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        )}
      </Field>

      {/* Category */}
      <Field label="Category" hint="Which goal does this count toward?">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Bubble
              key={c}
              selected={!categoryOther && category === c}
              accent={categoryAccent(c)}
              onClick={() => {
                setCategory(c);
                setCategoryOther(false);
              }}
            >
              {c}
            </Bubble>
          ))}
          <Bubble
            selected={categoryOther}
            onClick={() => {
              setCategoryOther(true);
              setCategory("");
            }}
          >
            Other
          </Bubble>
        </div>
        {categoryOther && (
          <input
            type="text"
            autoFocus
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Custom category"
            className="mt-3 w-full max-w-sm rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        )}
      </Field>

      {/* Activity */}
      <Field label="Activity" hint="Optional, but handy for the log.">
        <div className="flex flex-wrap gap-2">
          {ACTIVITIES.map((a) => (
            <Bubble
              key={a}
              selected={!activityOther && activity === a}
              onClick={() => {
                setActivity(a);
                setActivityOther(false);
              }}
            >
              {a}
            </Bubble>
          ))}
          <Bubble
            selected={activityOther}
            onClick={() => {
              setActivityOther(true);
              setActivity("");
            }}
          >
            Other
          </Bubble>
        </div>
        {activityOther && (
          <input
            type="text"
            autoFocus
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            placeholder="Custom activity"
            className="mt-3 w-full max-w-sm rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        )}
      </Field>

      {/* Notes */}
      <Field label="Notes" hint="Optional.">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="What did you work on?"
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </Field>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-soft disabled:opacity-60"
        >
          {submitting ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2">
        <label className="text-sm font-semibold text-slate-800">{label}</label>
        {hint && <span className="ml-2 text-xs text-slate-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}
