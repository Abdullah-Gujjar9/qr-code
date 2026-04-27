import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getCanonicalAppUrl, getCanonicalAppUrlError, hasCanonicalAppUrl } from "@/lib/app-url";
import { getStickerExportRows } from "@/lib/queries";
import { buildStickerQrUrl } from "@/lib/tokens";

function escapeCsvValue(value: string | boolean) {
  const stringValue = String(value);

  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

export async function GET(request: Request) {
  const adminSession = await getAdminSession();

  if (!adminSession) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  if (!hasCanonicalAppUrl()) {
    return new Response(getCanonicalAppUrlError() ?? "Missing APP_BASE_URL.", {
      status: 500,
    });
  }

  const rows = await getStickerExportRows();
  const origin = getCanonicalAppUrl();
  const header = ["serial_number", "token", "qr_url", "is_activated"];
  const lines = rows.map((row) =>
    [
      row.serial_number,
      row.token,
      buildStickerQrUrl(origin, row.token),
      row.is_activated,
    ]
      .map(escapeCsvValue)
      .join(","),
  );
  const csv = [header.join(","), ...lines].join("\n");

  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="stickers.csv"',
      "Cache-Control": "no-store",
    },
  });
}
