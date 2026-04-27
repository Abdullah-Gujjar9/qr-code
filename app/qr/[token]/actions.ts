"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { insertScanLog } from "@/lib/queries";
import { getSupabaseServerClient } from "@/lib/supabase";
import { normalizeToken } from "@/lib/tokens";
import { getFirstIp, type ActionState } from "@/lib/utils";
import { activationSchema, reportSchema } from "@/lib/validations";

async function getIpAddress() {
  const headerStore = await headers();
  return (
    getFirstIp(headerStore.get("x-forwarded-for")) ??
    headerStore.get("x-real-ip") ??
    null
  );
}

export async function activateSticker(
  token: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = activationSchema.safeParse({
    owner_name: formData.get("owner_name"),
    owner_phone: formData.get("owner_phone"),
    plate_number: formData.get("plate_number"),
    car_make: formData.get("car_make") || undefined,
    car_model: formData.get("car_model") || undefined,
    emergency_contact_name: formData.get("emergency_contact_name"),
    emergency_contact_phone: formData.get("emergency_contact_phone"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const normalizedToken = normalizeToken(token);

  try {
    const supabase = getSupabaseServerClient();
    const { data: activationResult, error: activationError } = await supabase.rpc(
      "activate_sticker",
      {
        p_token: normalizedToken,
        p_owner_name: parsed.data.owner_name,
        p_owner_phone: parsed.data.owner_phone,
        p_plate_number: parsed.data.plate_number,
        p_car_make: parsed.data.car_make || null,
        p_car_model: parsed.data.car_model || null,
        p_emergency_contact_name: parsed.data.emergency_contact_name,
        p_emergency_contact_phone: parsed.data.emergency_contact_phone,
        p_ip_address: await getIpAddress(),
      },
    );

    if (activationError) {
      throw activationError;
    }

    const status = activationResult?.status;

    if (status === "invalid") {
      return {
        ok: false,
        message: "This QR code is invalid or inactive.",
      };
    }

    if (status !== "activated" && status !== "already_activated") {
      throw new Error("Sticker activation RPC returned an unexpected result.");
    }
  } catch (error) {
    console.error("Activation failed", error);
    return {
      ok: false,
      message: "Activation could not be completed. Please try again.",
    };
  }

  redirect(`/qr/${normalizedToken}`);
}

export async function submitReport(
  token: string,
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = reportSchema.safeParse({
    report_type: formData.get("report_type"),
    note: formData.get("note") || undefined,
    reporter_phone: formData.get("reporter_phone") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the report details and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const normalizedToken = normalizeToken(token);

  try {
    const supabase = getSupabaseServerClient();
    const { data: sticker, error: stickerError } = await supabase
      .from("stickers")
      .select("id, is_activated")
      .eq("token", normalizedToken)
      .maybeSingle();

    if (stickerError) {
      throw stickerError;
    }

    if (!sticker || !sticker.is_activated) {
      return {
        ok: false,
        message: "This sticker is not ready to receive reports.",
      };
    }

    const { error: reportError } = await supabase.from("reports").insert({
      sticker_id: sticker.id,
      report_type: parsed.data.report_type,
      note: parsed.data.note || null,
      reporter_phone: parsed.data.reporter_phone || null,
    });

    if (reportError) {
      throw reportError;
    }

    await insertScanLog({
      stickerId: sticker.id,
      scanType: "report_submit",
      ipAddress: await getIpAddress(),
    });

    return {
      ok: true,
      message: "Report submitted. Thank you for helping resolve this quickly.",
    };
  } catch (error) {
    console.error("Report submit failed", error);
    return {
      ok: false,
      message: "Report could not be submitted. Please try again.",
    };
  }
}
