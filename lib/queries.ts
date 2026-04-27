import "server-only";
import { getSupabaseServerClient } from "@/lib/supabase";
import type {
  AdminScanLogRow,
  AdminReportRow,
  AdminStickerRow,
  Report,
  ScanLog,
  Sticker,
  StickerExportRow,
  StickerWithVehicle,
  Vehicle,
} from "@/lib/types";

function uniqueIds(values: Array<string | null | undefined>) {
  return Array.from(new Set(values.filter((value): value is string => Boolean(value))));
}

async function getVehiclesByIds(ids: string[]) {
  if (ids.length === 0) {
    return new Map<string, Vehicle>();
  }

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("vehicles")
    .select("*")
    .in("id", ids);

  if (error) {
    throw error;
  }

  return new Map((data ?? []).map((vehicle) => [vehicle.id, vehicle] as const));
}

async function getStickersByIds(ids: string[]) {
  if (ids.length === 0) {
    return new Map<string, Sticker>();
  }

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("stickers")
    .select("id, token, serial_sequence, serial_number, is_activated, vehicle_id, activated_at, created_at")
    .in("id", ids);

  if (error) {
    throw error;
  }

  return new Map((data ?? []).map((sticker) => [sticker.id, sticker] as const));
}

export async function getStickerByToken(token: string) {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("stickers")
    .select("id, token, serial_sequence, serial_number, is_activated, vehicle_id, activated_at, created_at")
    .eq("token", token)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return (data ?? null) as Sticker | null;
}

export async function getStickerWithVehicle(token: string) {
  const sticker = await getStickerByToken(token);

  if (!sticker) {
    return null;
  }

  if (!sticker.vehicle_id) {
    return {
      ...sticker,
      vehicle: null,
    };
  }

  const vehiclesById = await getVehiclesByIds([sticker.vehicle_id]);

  return {
    ...sticker,
    vehicle: vehiclesById.get(sticker.vehicle_id) ?? null,
  } satisfies StickerWithVehicle;
}

export async function insertScanLog(input: {
  stickerId: string;
  vehicleId?: string | null;
  scanType: "activation" | "public_scan" | "report_submit";
  ipAddress?: string | null;
}) {
  const supabase = getSupabaseServerClient();
  const { error } = await supabase.from("scan_logs").insert({
    sticker_id: input.stickerId,
    vehicle_id: input.vehicleId ?? null,
    scan_type: input.scanType,
    ip_address: input.ipAddress ?? null,
  });

  if (error) {
    console.error("Failed to insert scan log", error);
  }
}

export async function getAdminCounts() {
  const supabase = getSupabaseServerClient();

  const [
    totalStickers,
    activatedStickers,
    unactivatedStickers,
    totalReports,
    totalScans,
  ] = await Promise.all([
    supabase.from("stickers").select("id", { count: "exact", head: true }),
    supabase
      .from("stickers")
      .select("id", { count: "exact", head: true })
      .eq("is_activated", true),
    supabase
      .from("stickers")
      .select("id", { count: "exact", head: true })
      .eq("is_activated", false),
    supabase.from("reports").select("id", { count: "exact", head: true }),
    supabase.from("scan_logs").select("id", { count: "exact", head: true }),
  ]);

  const error =
    totalStickers.error ??
    activatedStickers.error ??
    unactivatedStickers.error ??
    totalReports.error ??
    totalScans.error;

  if (error) {
    throw error;
  }

  return {
    totalStickers: totalStickers.count ?? 0,
    activatedStickers: activatedStickers.count ?? 0,
    unactivatedStickers: unactivatedStickers.count ?? 0,
    totalReports: totalReports.count ?? 0,
    totalScans: totalScans.count ?? 0,
  };
}

export async function getAdminStickers() {
  const supabase = getSupabaseServerClient();
  const { data: stickers, error } = await supabase
    .from("stickers")
    .select("id, token, serial_sequence, serial_number, is_activated, vehicle_id, activated_at, created_at")
    .order("serial_sequence", { ascending: false });

  if (error) {
    throw error;
  }

  const vehiclesById = await getVehiclesByIds(
    uniqueIds((stickers ?? []).map((sticker) => sticker.vehicle_id)),
  );

  return (stickers ?? []).map((sticker) => ({
    ...sticker,
    vehicle: sticker.vehicle_id
      ? (() => {
          const vehicle = vehiclesById.get(sticker.vehicle_id);
          return vehicle
            ? {
                plate_number: vehicle.plate_number,
                owner_name: vehicle.owner_name,
              }
            : null;
        })()
      : null,
  })) as AdminStickerRow[];
}

export async function getExistingStickerTokens(tokens: string[]) {
  if (tokens.length === 0) {
    return new Set<string>();
  }

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("stickers")
    .select("token")
    .in("token", tokens);

  if (error) {
    throw error;
  }

  return new Set((data ?? []).map((row) => row.token));
}

export async function generateStickerBatchRows(tokens: string[]) {
  if (tokens.length === 0) {
    return [] as Array<Pick<Sticker, "token" | "serial_number">>;
  }

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.rpc("generate_sticker_batch", {
    p_tokens: tokens,
  });

  if (error) {
    throw error;
  }

  return (data ?? []) as Array<Pick<Sticker, "token" | "serial_number">>;
}

export async function getStickerExportRows() {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("stickers")
    .select("serial_number, token, is_activated")
    .order("serial_sequence", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as StickerExportRow[];
}

export async function getAdminScanLogs() {
  const supabase = getSupabaseServerClient();
  const { data: scanLogs, error } = await supabase
    .from("scan_logs")
    .select("id, sticker_id, vehicle_id, scan_type, ip_address, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  const typedScanLogs = (scanLogs ?? []) as ScanLog[];
  const [vehiclesById, stickersById] = await Promise.all([
    getVehiclesByIds(uniqueIds(typedScanLogs.map((scan) => scan.vehicle_id))),
    getStickersByIds(uniqueIds(typedScanLogs.map((scan) => scan.sticker_id))),
  ]);

  return typedScanLogs.map((scan) => {
    const vehicle = scan.vehicle_id ? vehiclesById.get(scan.vehicle_id) : null;
    const sticker = stickersById.get(scan.sticker_id);

    return {
      ...scan,
      vehicle: vehicle
        ? {
            plate_number: vehicle.plate_number,
            owner_name: vehicle.owner_name,
          }
        : null,
      sticker: sticker
        ? {
            token: sticker.token,
            serial_number: sticker.serial_number,
          }
        : null,
    };
  }) as AdminScanLogRow[];
}

export async function getAdminReports() {
  const supabase = getSupabaseServerClient();
  const { data: reports, error } = await supabase
    .from("reports")
    .select("id, vehicle_id, sticker_id, report_type, note, reporter_phone, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  const typedReports = (reports ?? []) as Report[];
  const [vehiclesById, stickersById] = await Promise.all([
    getVehiclesByIds(uniqueIds(typedReports.map((report) => report.vehicle_id))),
    getStickersByIds(uniqueIds(typedReports.map((report) => report.sticker_id))),
  ]);

  return typedReports.map((report) => {
    const vehicle = vehiclesById.get(report.vehicle_id);
    const sticker = stickersById.get(report.sticker_id);

    return {
      ...report,
      vehicle: vehicle
        ? {
            plate_number: vehicle.plate_number,
            owner_name: vehicle.owner_name,
          }
        : null,
      sticker: sticker
        ? {
            token: sticker.token,
            serial_number: sticker.serial_number,
          }
        : null,
    };
  }) as AdminReportRow[];
}
