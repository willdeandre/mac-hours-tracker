"use client";

import Link from "next/link";
import { useEntries } from "@/lib/useEntries";
import { computeGoalProgress, isCompleted } from "@/lib/goals";
import ProgressRing from "@/components/ProgressRing";
import GoalBar from "@/components/GoalBar";
import ExportButton from "@/components/ExportButton";
import SetupNotice from "@/components/SetupNotice";

export default function DashboardPage() {
  const { entries, loading, error, configured } = useEntries();

  if (!configured) {
    return (
      <div className="space-y-6">
        <PageHeader />
        <SetupNotice />
      </div>
    );
  }

  const progress = computeGoalProgress(entries);
  const total = progress[0];
  const others = progress.slice(1);
  const completedCount = entries.filter(isCompleted).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader />
        <ExportButton entries={entries} />
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <>
          {/* Headline goal: progress to 3,000 hours */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col items-center gap-6 md:flex-row md:gap-10">
              <ProgressRing
                percent={total.percent}
                completed={total.completed}
                required={total.required}
                accent={total.accent}
              />
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-xl font-bold text-slate-900">
                  Progress to {total.required.toLocaleString()} Hours
                </h2>
                <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
                  <Stat label="Completed" value={fmt(total.completed)} />
                  <Stat label="Remaining" value={fmt(total.remaining)} />
                  <Stat label="Entries" value={String(completedCount)} />
                </dl>
                <Link
                  href="/intake"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-soft"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Log hours
                </Link>
              </div>
            </div>
          </section>

          {/* Sub-goals as horizontal bars */}
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Category Goals
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {others.map((goal) => (
                <GoalBar key={goal.key} goal={goal} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function PageHeader() {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
      <p className="text-sm text-slate-500">Clinical supervision hours at a glance.</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-2 py-3">
      <div className="text-lg font-bold text-slate-900">{value}</div>
      <div className="text-xs font-medium text-slate-500">{label}</div>
    </div>
  );
}

function fmt(n: number): string {
  const r = Math.round(n * 10) / 10;
  return r.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="h-72 animate-pulse rounded-3xl bg-slate-100" />
      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
