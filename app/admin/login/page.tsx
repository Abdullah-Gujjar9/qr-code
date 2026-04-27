import { redirect } from "next/navigation";
import { signInAdmin } from "@/app/admin/login/actions";
import { AdminLoginForm } from "@/components/admin-login-form";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-shell";
import {
  getAdminAuthConfigError,
  getAdminSession,
  hasAdminAuthConfig,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();

  if (session) {
    redirect("/admin");
  }

  if (!hasAdminAuthConfig()) {
    return (
      <PageShell>
        <EmptyState
          message={`${getAdminAuthConfigError()} Add the values to .env.local before using the admin area.`}
          title="Admin authentication is not configured"
        />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="mx-auto grid w-full max-w-md gap-4 rounded-2xl border border-[#d7ddd8] bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0e6b57]">
            Admin access
          </p>
          <h1 className="text-3xl font-bold text-[#17211d]">
            Sign in to manage sticker inventory
          </h1>
          <p className="text-sm leading-6 text-[#4f5f57]">
            This area controls sticker generation, printable export, activation visibility, and incident reports.
          </p>
        </div>

        <AdminLoginForm action={signInAdmin} />
      </section>
    </PageShell>
  );
}
