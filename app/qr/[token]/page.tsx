import { headers } from "next/headers";
import { ActionButtons } from "@/components/action-buttons";
import { ActivationForm } from "@/components/activation-form";
import { EmptyState } from "@/components/empty-state";
import { PageShell } from "@/components/page-shell";
import { activateSticker, submitReport } from "@/app/qr/[token]/actions";
import { getStickerWithVehicle, insertScanLog } from "@/lib/queries";
import {
  getSupabaseConfigError,
  getSupabaseRuntimeErrorMessage,
  hasSupabaseConfig,
} from "@/lib/supabase";
import { normalizeToken } from "@/lib/tokens";
import { getFirstIp } from "@/lib/utils";

export const dynamic = "force-dynamic";

type QrPageProps = {
  params: { token: string } | Promise<{ token: string }>;
};

async function getIpAddress() {
  const headerStore = await headers();
  return (
    getFirstIp(headerStore.get("x-forwarded-for")) ??
    headerStore.get("x-real-ip") ??
    null
  );
}

async function resolveParams(params: QrPageProps["params"]) {
  return Promise.resolve(params);
}

export default async function QrPage({ params }: QrPageProps) {
  const { token: rawToken } = await resolveParams(params);
  const token = normalizeToken(rawToken);

  if (!hasSupabaseConfig()) {
    return (
      <PageShell showNav={false}>
        <div className="mx-auto w-full max-w-md pt-6">
          <EmptyState
            message={`${getSupabaseConfigError()} Then run supabase/schema.sql and supabase/seed.sql.`}
            title="Supabase is not configured"
          />
        </div>
      </PageShell>
    );
  }

  let sticker;

  try {
    sticker = await getStickerWithVehicle(token);
  } catch (error) {
    console.error("QR lookup failed", error);
    return (
      <PageShell showNav={false}>
        <div className="mx-auto w-full max-w-md pt-6">
          <EmptyState
            message={getSupabaseRuntimeErrorMessage(
              error,
              "The app could not read this sticker from Supabase. Check the environment variables, schema, and seed data.",
            )}
            title="Database connection failed"
          />
        </div>
      </PageShell>
    );
  }

  if (!sticker) {
    return (
      <PageShell showNav={false}>
        <div className="mx-auto w-full max-w-md pt-6">
          <EmptyState
            actionLabel="Back to home"
            href="/"
            message="This sticker token was not found in the stickers table."
            title="Invalid QR code"
          />
        </div>
      </PageShell>
    );
  }

  if (!sticker.is_activated) {
    return (
      <PageShell showNav={false}>
        <section className="mx-auto grid w-full max-w-2xl gap-4 pt-4 sm:pt-8">
          <div className="rounded-2xl border border-[#d7ddd8] bg-white p-6 shadow-sm sm:p-8">
            <div className="grid gap-3">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0e6b57]">
                First scan
              </p>
              <h1 className="text-3xl font-bold text-[#17211d] sm:text-4xl">
                Activate this sticker
              </h1>
              <p className="text-sm leading-6 text-[#4f5f57] sm:text-base">
                Save the owner and emergency contact details for this vehicle. Later scans will show the live action buttons instead of this form.
              </p>
              <div className="rounded-xl border border-[#e3e8e4] bg-[#f8faf8] px-4 py-3 text-sm text-[#1e322b]">
                Token: <span className="font-mono font-semibold">{sticker.token}</span>
              </div>
            </div>

            <div className="mt-6">
              <ActivationForm action={activateSticker.bind(null, token)} />
            </div>
          </div>
        </section>
      </PageShell>
    );
  }

  const vehicle = sticker.vehicle;

  if (!vehicle) {
    return (
      <PageShell showNav={false}>
        <div className="mx-auto w-full max-w-md pt-6">
          <EmptyState
            message="The sticker is activated, but the linked vehicle row is missing. Check stickers.vehicle_id and the vehicles table."
            title="Vehicle record unavailable"
          />
        </div>
      </PageShell>
    );
  }

  await insertScanLog({
    stickerId: sticker.id,
    vehicleId: vehicle.id,
    scanType: "public_scan",
    ipAddress: await getIpAddress(),
  });

  return (
    <PageShell showNav={false}>
      <section className="mx-auto grid w-full max-w-md gap-4 pt-4 sm:pt-8">
        <div className="rounded-2xl border border-[#d7ddd8] bg-white p-5 shadow-sm">
          <div className="grid gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0e6b57]">
              Vehicle assistance
            </p>
            <h1 className="text-3xl font-bold text-[#17211d]">
              Need the driver?
            </h1>
            <p className="text-sm leading-6 text-[#4f5f57]">
              Use one of the actions below. This page is designed for quick contact and quick reporting.
            </p>
          </div>
        </div>

        <ActionButtons
          emergencyPhone={vehicle.emergency_contact_phone}
          ownerPhone={vehicle.owner_phone}
          reportAction={submitReport.bind(null, token)}
        />

        <p className="rounded-xl border border-[#d7ddd8] bg-white px-4 py-3 text-center text-xs leading-5 text-[#4f5f57] shadow-sm">
          Calls use the numbers saved during activation. No owner profile details are shown on this page.
        </p>
      </section>
    </PageShell>
  );
}
