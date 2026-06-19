import type { Metadata } from "next";
import "./globals.css";
import NavBar from "@/components/NavBar";
import { LockProvider } from "@/components/LockProvider";
import PasswordGate from "@/components/PasswordGate";

export const metadata: Metadata = {
  title: "Clinical Hours Tracker",
  description: "Track progress toward 3,000 clinical supervision hours.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <LockProvider>
          <div className="min-h-full">
            <NavBar />
            <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 sm:px-6">
              <PasswordGate>{children}</PasswordGate>
            </main>
          </div>
        </LockProvider>
      </body>
    </html>
  );
}
