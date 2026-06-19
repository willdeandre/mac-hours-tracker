import type { Entry } from "./types";
import { isFuture } from "./dates";

// An entry is "completed" once its date is today or in the past; anything dated
// after today is "scheduled". This is derived purely from the date, not a stored
// status — so a scheduled item becomes completed automatically when its day comes.
export function isScheduled(entry: Entry): boolean {
  return isFuture(entry.entry_date);
}
export function isCompleted(entry: Entry): boolean {
  return !isFuture(entry.entry_date);
}

export interface Goal {
  key: string;
  label: string;
  required: number;
  // category to match against an entry; null means "all entries count" (the grand total)
  category: string | null;
  accent: string; // tailwind gradient/colour token used for the bar
}

// Required hours come from the "Dashboard" sheet of the source spreadsheet.
export const GOALS: Goal[] = [
  { key: "total", label: "Total Hours", required: 3000, category: null, accent: "#4f46e5" },
  { key: "dcc", label: "Direct Client Care", required: 1200, category: "Direct Client Care", accent: "#0ea5e9" },
  { key: "dcs", label: "Direct Clinical Supervision", required: 100, category: "Direct Clinical Supervision", accent: "#10b981" },
  { key: "obs", label: "Direct Observation", required: 25, category: "Direct Observation", accent: "#f59e0b" },
  { key: "grp", label: "Group Supervision", required: 25, category: "Group Supervision", accent: "#ec4899" },
];

// The category options offered as quick-select bubbles on the intake page.
// Mirrors the goal categories (minus the synthetic "total").
export const CATEGORIES: string[] = GOALS
  .filter((g) => g.category !== null)
  .map((g) => g.category as string);

// Activity types seen in the spreadsheet, offered as quick-select bubbles.
export const ACTIVITIES: string[] = [
  "Individual Therapy",
  "Group Therapy",
  "Treatment Planning",
  "Case Management",
  "Documentation",
  "Assessment",
  "Individual Supervision",
];

// Quick hour buttons on the intake page (9 buttons + an "Other" fallback).
export const HOUR_PRESETS: number[] = [0.5, 1, 2, 3, 4, 5, 6, 7, 8];

export interface GoalProgress extends Goal {
  completed: number;
  remaining: number;
  percent: number; // 0-100, clamped
}

// Only completed entries (today or earlier) count toward goal totals;
// future-dated entries are scheduled and don't count yet.
export function computeGoalProgress(entries: Entry[]): GoalProgress[] {
  const done = entries.filter(isCompleted);
  return GOALS.map((goal) => {
    const completed = done
      .filter((e) => goal.category === null || e.category === goal.category)
      .reduce((sum, e) => sum + (Number(e.hours) || 0), 0);
    const remaining = Math.max(0, goal.required - completed);
    const percent = goal.required > 0 ? Math.min(100, (completed / goal.required) * 100) : 0;
    return { ...goal, completed, remaining, percent };
  });
}
