import type { Entry } from "./types";
import { startOfWeek, addDays, isFuture } from "./dates";

function escapeCell(value: string | number | boolean): string {
  const s = String(value);
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

// "Week Ending" in the source spreadsheet is the Friday of the entry's week.
function weekEnding(iso: string): string {
  return addDays(startOfWeek(iso), 4); // Monday + 4 = Friday
}

// Columns mirror the original "Hours Log" sheet (minus the Group/Supervision
// flags), plus a running Cumulative Hours total and a Status column.
const HEADERS = [
  "Date",
  "Week Ending",
  "Category",
  "Activity",
  "Hours",
  "Cumulative Hours",
  "Notes",
  "Status",
];

export function entriesToCSV(entries: Entry[]): string {
  const rows = [...entries].sort((a, b) =>
    a.entry_date < b.entry_date ? -1 : a.entry_date > b.entry_date ? 1 : 0
  );
  const lines = [HEADERS.join(",")];
  // Status is derived from the date: today-or-earlier = completed, later = scheduled.
  // Cumulative is the running total of completed hours only (matches the dashboard);
  // scheduled rows leave the cumulative cell blank since they don't count yet.
  let cumulative = 0;
  for (const e of rows) {
    const scheduled = isFuture(e.entry_date);
    let cumulativeCell: number | string = "";
    if (!scheduled) {
      cumulative += Number(e.hours) || 0;
      cumulativeCell = cumulative;
    }
    lines.push(
      [
        e.entry_date,
        weekEnding(e.entry_date),
        e.category,
        e.activity,
        e.hours,
        cumulativeCell,
        e.notes,
        scheduled ? "scheduled" : "completed",
      ]
        .map(escapeCell)
        .join(",")
    );
  }
  return lines.join("\n");
}

export function downloadCSV(entries: Entry[], filename = "clinical-hours.csv"): void {
  const csv = entriesToCSV(entries);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
