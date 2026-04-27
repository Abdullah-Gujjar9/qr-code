import { AdminLogoutButton } from "@/components/admin-logout-button";
import { DataTable } from "@/components/data-table";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-shell";
import { requireAdminSession } from "@/lib/admin-auth";
import { getAdminScanLogs } from "@/lib/queries";
import {
  getSupabaseConfigError,
  getSupabaseRuntimeErrorMessage,
  hasSupabaseConfig,
} from "@/lib/supabase";
import { formatDateTime, formatScanType } from "@/lib/utils";
import type { AdminScanLogRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminScansPage() {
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

  let scanLogs: AdminScanLogRow[];

  try {
    scanLogs = await getAdminScanLogs();
  } catch (error) {
    console.error("Admin scan logs failed", error);
    return (
      <PageShell>
        <EmptyState
          message={getSupabaseRuntimeErrorMessage(
            error,
            "Scan logs need a working Supabase connection plus the schema and seed files applied.",
          )}
          title="Scan log data unavailable"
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
            <h1 className="text-3xl font-bold text-[#17211d]">Scan Logs</h1>
            <p className="max-w-2xl text-sm leading-6 text-[#4f5f57]">
              Review activation events, public scans, and submitted reports across your sticker inventory.
            </p>
          </div>
          <AdminLogoutButton />
        </div>
      </section>

      <DataTable
        columns={[
          {
            header: "Scan type",
            cell: (row) => formatScanType(row.scan_type),
          },
          {
            header: "Sticker serial",
            cell: (row) => row.sticker?.serial_number ?? "Unknown",
          },
          {
            header: "Sticker token",
            cell: (row) => row.sticker?.token ?? "Unknown",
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
            header: "IP address",
            cell: (row) => row.ip_address ?? "Unavailable",
          },
          {
            header: "Created at",
            cell: (row) => formatDateTime(row.created_at),
          },
        ]}
        emptyMessage="No scan logs yet. Activation scans, later scans, and report submissions will appear here."
        getRowKey={(row) => row.id}
        rows={scanLogs}
      />
    </PageShell>
  );
}
