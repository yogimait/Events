import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DashboardClient } from "./DashboardClient";
import { DashboardSignInClient } from "./DashboardSignInClient";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <DashboardSignInClient />;
  }

  const adminEmails =
    process.env.ADMIN_EMAILS?.split(",").map((e) => e.trim()) ?? [];

  if (!user.email || !adminEmails.includes(user.email)) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Access restricted
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Your account does not have access to the admin dashboard. Make sure
          your email is listed in the <code>ADMIN_EMAILS</code> environment
          variable.
        </p>
      </div>
    );
  }

  return <DashboardClient adminEmail={user.email} />;
}

