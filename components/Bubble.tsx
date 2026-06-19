"use client";

export default function Bubble({
  children,
  selected,
  onClick,
  accent,
}: {
  children: React.ReactNode;
  selected: boolean;
  onClick: () => void;
  accent?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={selected && accent ? { backgroundColor: accent, borderColor: accent } : undefined}
      className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
        selected
          ? "border-brand bg-brand text-white shadow-sm"
          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
  );
}
