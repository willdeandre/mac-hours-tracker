"use client";

import { useAuth } from "./AuthProvider";
import LoginForm from "./LoginForm";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { configured, loading, session } = useAuth();

  // Not connected to Supabase yet — let the pages show their setup notice.
  if (!configured) return <>{children}</>;

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-brand" />
      </div>
    );
  }

  if (!session) return <LoginForm />;

  return <>{children}</>;
}
