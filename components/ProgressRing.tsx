"use client";

import { useEffect, useState } from "react";

interface Props {
  percent: number; // 0-100
  completed: number;
  required: number;
  accent?: string;
}

function formatHours(n: number): string {
  // Show up to one decimal, but drop a trailing ".0".
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export default function ProgressRing({
  percent,
  completed,
  required,
  accent = "#4f46e5",
}: Props) {
  const size = 320;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  // Animate from empty to the real value on mount.
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(percent));
    return () => cancelAnimationFrame(t);
  }, [percent]);

  const offset = circumference * (1 - Math.min(100, Math.max(0, shown)) / 100);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[340px]">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={accent} />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={stroke}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="progress-anim"
        />
      </svg>

      {/* Center content sits inside the ring, wrapping "the guy". */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <svg
          viewBox="0 0 24 24"
          className="mb-1 h-10 w-10 text-slate-300"
          fill="currentColor"
        >
          <circle cx="12" cy="7.5" r="4" />
          <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8H4z" />
        </svg>
        <div className="text-6xl font-extrabold leading-none tracking-tight text-slate-900">
          {formatHours(completed)}
        </div>
        <div className="mt-1 text-sm font-medium text-slate-500">
          of {required.toLocaleString()} hours
        </div>
        <div
          className="mt-3 rounded-full px-3 py-1 text-sm font-semibold text-white"
          style={{ backgroundColor: accent }}
        >
          {percent.toFixed(1)}%
        </div>
      </div>
    </div>
  );
}
