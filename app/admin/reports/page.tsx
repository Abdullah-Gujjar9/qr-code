import { AdminLogoutButton } from "@/components/admin-logout-button";
import { DataTable } from "@/components/data-table";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-shell";
import { requireAdminSession } from "@/lib/admin-auth";
import { getAdminReports } from "@/lib/queries";
import {
  getSupabaseConfigError,
  getSupabaseRuntimeErrorMessage,
  hasSupabaseConfig,
} from "@/lib/supabase";
import { formatDateTime, formatReportType } from "@/lib/utils";
import type { AdminReportRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  await requireAdminSession();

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

  let reports: AdminReportRow[];

  try {
    reports = await getAdminReports();
  } catch (error) {
    console.error("Admin reports failed", error);
    return (
      <PageShell>
        <EmptyState
          message={getSupabaseRuntimeErrorMessage(
            error,
            "Report data needs a working Supabase connection plus the schema and seed files applied.",
          )}
          title="Report data unavailable"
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
            <h1 className="text-3xl font-bold text-[#17211d]">Reports</h1>
            <p className="max-w-2xl text-sm leading-6 text-[#4f5f57]">
              Real report rows from Supabase submitted from the activated QR flow.
            </p>
          </div>
          <AdminLogoutButton />
        </div>
      </section>

      <DataTable
        columns={[
          {
            header: "Report type",
            cell: (row) => (
              <span className="font-semibold">
                {formatReportType(row.report_type)}
              </span>
            ),
          },
          {
            header: "Plate number",
            cell: (row) => row.vehicle?.plate_number ?? "Not set",
          },
          {
            header: "Owner name",
            cell: (row) => row.vehicle?.owner_name ?? "Not set",
          },
          {
            header: "Sticker token",
            cell: (row) => row.sticker?.token ?? "Unknown",
          },
          {
            header: "Sticker serial",
            cell: (row) => row.sticker?.serial_number ?? "Unknown",
          },
          {
            header: "Reporter phone",
            cell: (row) => row.reporter_phone ?? "Not provided",
          },
          {
            header: "Note",
            cell: (row) => row.note ?? "No note",
          },
          {
            header: "Created at",
            cell: (row) => formatDateTime(row.created_at),
          },
        ]}
        emptyMessage="No reports yet. Submitted public reports will appear here."
        getRowKey={(row) => row.id}
        rows={reports}
      />
    </PageShell>
  );
}
