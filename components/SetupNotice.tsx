export default function SetupNotice() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
      <h2 className="text-lg font-semibold">Almost there — connect the database</h2>
      <p className="mt-2 text-sm leading-relaxed">
        The app is running, but it isn&apos;t connected to Supabase yet, so there&apos;s
        nothing to read or save. To finish setup:
      </p>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
        <li>Create a free project at supabase.com.</li>
        <li>
          In Supabase, open <strong>SQL Editor</strong> and run the contents of{" "}
          <code className="rounded bg-amber-100 px-1">supabase/schema.sql</code>.
        </li>
        <li>
          Copy your project URL and anon key from{" "}
          <strong>Project Settings → API</strong>.
        </li>
        <li>
          Add them as <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
          and{" "}
          <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
          (in <code className="rounded bg-amber-100 px-1">.env.local</code> locally, or in
          Vercel&apos;s Environment Variables), then restart / redeploy.
        </li>
      </ol>
      <p className="mt-3 text-xs text-amber-700">
        Full walkthrough is in <code className="rounded bg-amber-100 px-1">README.md</code>.
      </p>
    </div>
  );
}
