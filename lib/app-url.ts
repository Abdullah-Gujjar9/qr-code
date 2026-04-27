import "server-only";

type CanonicalAppUrlState = {
  value: string;
  error: string | null;
};

const LOCALHOST_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);

function readCanonicalAppUrl(): CanonicalAppUrlState {
  const rawValue = process.env.APP_BASE_URL?.trim() ?? "";

  if (!rawValue) {
    return {
      value: "",
      error:
        "Missing APP_BASE_URL for printable QR export URLs.",
    };
  }

  let parsed: URL;

  try {
    parsed = new URL(rawValue);
  } catch {
    return {
      value: "",
      error:
        "APP_BASE_URL must be a full absolute URL such as https://stickers.example.com.",
    };
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return {
      value: "",
      error: "APP_BASE_URL must use http or https.",
    };
  }

  if (
    parsed.protocol !== "https:" &&
    !LOCALHOST_HOSTNAMES.has(parsed.hostname)
  ) {
    return {
      value: "",
      error:
        "APP_BASE_URL must use https in production so printed QR stickers always open securely.",
    };
  }

  if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
    return {
      value: "",
      error:
        "APP_BASE_URL must be the site origin only, with no path, query string, or hash.",
    };
  }

  return {
    value: parsed.origin,
    error: null,
  };
}

export function hasCanonicalAppUrl() {
  return Boolean(readCanonicalAppUrl().value);
}

export function getCanonicalAppUrlError() {
  return readCanonicalAppUrl().error;
}

export function getCanonicalAppUrl() {
  const { value, error } = readCanonicalAppUrl();

  if (!value) {
    throw new Error(
      error ?? "Missing APP_BASE_URL for printable QR export URLs.",
    );
  }

  return value;
}
