import Link from "next/link";
import { generateStickerBatch } from "@/app/admin/stickers/actions";
import { AdminLogoutButton } from "@/components/admin-logout-button";
import { DataTable } from "@/components/data-table";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-shell";
import { StickerBatchForm } from "@/components/sticker-batch-form";
import { StatusBadge } from "@/components/status-badge";
import { requireAdminSession } from "@/lib/admin-auth";
import { getAdminStickers } from "@/lib/queries";
import {
  getSupabaseConfigError,
  getSupabaseRuntimeErrorMessage,
  hasSupabaseConfig,
} from "@/lib/supabase";
import { buildStickerQrPath } from "@/lib/tokens";
import { formatDateTime } from "@/lib/utils";
import type { AdminStickerRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminStickersPage() {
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

  let stickers: AdminStickerRow[];

  try {
    stickers = await getAdminStickers();
  } catch (error) {
    console.error("Admin stickers failed", error);
    return (
      <PageShell>
        <EmptyState
          message={getSupabaseRuntimeErrorMessage(
            error,
            "Sticker data needs a working Supabase connection plus the schema and seed files applied.",
          )}
          title="Sticker data unavailable"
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
            <h1 className="text-3xl font-bold text-[#17211d]">Stickers</h1>
            <p className="max-w-2xl text-sm leading-6 text-[#4f5f57]">
              Generate sticker batches, export printable CSV data, and review whether each token has been activated.
            </p>
          </div>
          <AdminLogoutButton />
        </div>
      </section>

      <StickerBatchForm action={generateStickerBatch} />

      <DataTable
        columns={[
          {
            header: "Serial number",
            cell: (row) => (
              <span className="font-semibold">{row.serial_number}</span>
            ),
          },
          {
            header: "Token",
            cell: (row) => (
              <span className="font-mono text-xs">{row.token}</span>
            ),
          },
          {
            header: "QR page",
            cell: (row) => (
              <Link
                className="text-sm font-medium text-[#0e6b57] hover:text-[#0a4e40]"
                href={buildStickerQrPath(row.token)}
                rel="noreferrer"
                target="_blank"
              >
                Open QR
              </Link>
            ),
          },
          {
            header: "Activated status",
            cell: (row) => <StatusBadge active={row.is_activated} />,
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
            header: "Activated at",
            cell: (row) => formatDateTime(row.activated_at),
          },
        ]}
        emptyMessage="No stickers found yet. Generate a batch above to create printable QR sticker rows."
        getRowKey={(row) => row.id}
        rows={stickers}
      />
    </PageShell>
  );
}
