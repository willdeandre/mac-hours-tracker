"use client";

import { downloadCSV } from "@/lib/csv";
import type { Entry } from "@/lib/types";

export default function ExportButton({
  entries,
  className = "",
}: {
  entries: Entry[];
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => downloadCSV(entries)}
      disabled={entries.length === 0}
      className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      title="Download all entries as a CSV spreadsheet"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
      </svg>
      Export CSV
    </button>
  );
}
