"use client";

import { useEffect, useState } from "react";
import type { GoalProgress } from "@/lib/goals";

function formatHours(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export default function GoalBar({ goal }: { goal: GoalProgress }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(goal.percent));
    return () => cancelAnimationFrame(t);
  }, [goal.percent]);

  const complete = goal.percent >= 100;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800">{goal.label}</h3>
        <span className="text-sm font-semibold text-slate-900">
          {formatHours(goal.completed)}
          <span className="font-normal text-slate-400">
            {" "}/ {goal.required.toLocaleString()}
          </span>
        </span>
      </div>

      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="progress-anim h-full rounded-full"
          style={{
            width: `${Math.min(100, shown)}%`,
            background: `linear-gradient(90deg, ${goal.accent}, #06b6d4)`,
          }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="font-medium" style={{ color: goal.accent }}>
          {goal.percent.toFixed(1)}%
        </span>
        <span className="text-slate-400">
          {complete ? "Goal met 🎉" : `${formatHours(goal.remaining)} hours to go`}
        </span>
      </div>
    </div>
  );
}
