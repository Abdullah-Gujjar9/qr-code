import Link from "next/link";
import { AdminSummaryCards } from "@/components/admin-summary-cards";
import { AdminLogoutButton } from "@/components/admin-logout-button";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-shell";
import { requireAdminSession } from "@/lib/admin-auth";
import { getAdminCounts } from "@/lib/queries";
import {
  getSupabaseConfigError,
  getSupabaseRuntimeErrorMessage,
  hasSupabaseConfig,
} from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const adminSession = await requireAdminSession();

  if (!hasSupabaseConfig()) {
    return (
      <PageShell>
        <EmptyState
          message={`${getSupabaseConfigError()} Then run supabase/schema.sql and supabase/seed.sql.`}
          title="Supabase is not configured"
        />
      </PageShell>
    );
  }

  let counts;

  try {
    counts = await getAdminCounts();
  } catch (error) {
    console.error("Admin counts failed", error);
    return (
      <PageShell>
        <EmptyState
          message={getSupabaseRuntimeErrorMessage(
            error,
            "Admin data needs a working Supabase connection plus the schema and seed files applied.",
          )}
          title="Admin data unavailable"
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="grid gap-3 rounded-2xl border border-[#d7ddd8] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="grid gap-3">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0e6b57]">
              Admin
            </p>
            <h1 className="text-3xl font-bold text-[#17211d]">QR Operations</h1>
            <p className="max-w-2xl text-sm leading-6 text-[#4f5f57]">
              Signed in as {adminSession.email}. Use these screens to manage sticker inventory, activation progress, and incoming incident activity.
            </p>
          </div>
          <AdminLogoutButton />
        </div>
      </section>

      <AdminSummaryCards counts={counts} />

      <section className="grid gap-3 sm:grid-cols-3">
        <Link
          className="rounded-xl border border-[#d7ddd8] bg-white p-5 shadow-sm transition hover:border-[#b8d8ca] hover:bg-[#f8fbf9]"
          href="/admin/stickers"
        >
          <h2 className="text-lg font-semibold text-[#17211d]">Stickers</h2>
          <p className="mt-2 text-sm leading-6 text-[#4f5f57]">
            Review tokens, serial numbers, activation state, and linked vehicle details.
          </p>
        </Link>
        <Link
          className="rounded-xl border border-[#d7ddd8] bg-white p-5 shadow-sm transition hover:border-[#b8d8ca] hover:bg-[#f8fbf9]"
          href="/admin/reports"
        >
          <h2 className="text-lg font-semibold text-[#17211d]">Reports</h2>
          <p className="mt-2 text-sm leading-6 text-[#4f5f57]">
            See wrong parking and accident reports submitted from activated QR pages.
          </p>
        </Link>
        <Link
          className="rounded-xl border border-[#d7ddd8] bg-white p-5 shadow-sm transition hover:border-[#b8d8ca] hover:bg-[#f8fbf9]"
          href="/admin/scans"
        >
          <h2 className="text-lg font-semibold text-[#17211d]">Scan logs</h2>
          <p className="mt-2 text-sm leading-6 text-[#4f5f57]">
            Review activation scans, later public scans, and report submissions for operational visibility.
          </p>
        </Link>
      </section>
    </PageShell>
  );
}
