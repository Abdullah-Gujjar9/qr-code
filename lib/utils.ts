export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
};

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function formatDateTime(value: string | null) {
  if (!value) {
    return "Not activated";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatReportType(type: string) {
  if (type === "wrong_parking") {
    return "Wrong parking";
  }

  if (type === "accident") {
    return "Accident";
  }

  return type;
}

export function formatScanType(type: string) {
  if (type === "activation") {
    return "Activation";
  }

  if (type === "public_scan") {
    return "Public scan";
  }

  if (type === "report_submit") {
    return "Report submit";
  }

  return type;
}

export function normalizePhone(phone: string | null | undefined) {
  const compact = phone?.replace(/[^\d+]/g, "") ?? "";

  if (!compact || compact === "+") {
    return null;
  }

  return compact;
}

export function phoneToTel(phone: string | null | undefined) {
  const compact = normalizePhone(phone);
  return compact ? `tel:${compact}` : null;
}

export function getFirstIp(value: string | null) {
  return value?.split(",")[0]?.trim() || null;
}
