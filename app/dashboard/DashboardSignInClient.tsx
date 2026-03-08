'use client';

import { GoogleSignInButton } from "@/components/GoogleSignInButton";

export function DashboardSignInClient() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        Admin dashboard
      </h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Sign in with your Google account to review, filter, and import scraped
        events.
      </p>
      <div className="mt-2">
        <GoogleSignInButton />
      </div>
      <p className="text-xs text-zinc-500 dark:text-zinc-500">
        Access is restricted to authorised admin emails configured in the
        deployment environment.
      </p>
    </div>
  );
}

