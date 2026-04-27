const ADMIN_SESSION_COOKIE = "vehicle_qr_admin_session";
const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

export type AdminSessionPayload = {
  email: string;
  exp: number;
};

const textEncoder = new TextEncoder();

function getBuffer() {
  return (globalThis as { Buffer?: typeof Buffer }).Buffer;
}

function encodeBase64Url(bytes: Uint8Array) {
  const BufferCtor = getBuffer();

  if (BufferCtor) {
    return BufferCtor.from(bytes).toString("base64url");
  }

  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/u, "");
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
  const BufferCtor = getBuffer();

  if (BufferCtor) {
    return new Uint8Array(BufferCtor.from(padded, "base64"));
  }

  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function safeCompare(left: string, right: string) {
  const leftBytes = textEncoder.encode(left);
  const rightBytes = textEncoder.encode(right);
  const maxLength = Math.max(leftBytes.length, rightBytes.length);
  let mismatch = leftBytes.length ^ rightBytes.length;

  for (let index = 0; index < maxLength; index += 1) {
    mismatch |= (leftBytes[index] ?? 0) ^ (rightBytes[index] ?? 0);
  }

  return mismatch === 0;
}

export function readAdminSessionConfig() {
  return {
    email: process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "",
    sessionSecret: process.env.ADMIN_SESSION_SECRET ?? "",
  };
}

async function signValue(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, textEncoder.encode(value));
  return encodeBase64Url(new Uint8Array(signature));
}

export async function encodeAdminSession(
  payload: AdminSessionPayload,
  secret: string,
) {
  const serialized = encodeBase64Url(
    textEncoder.encode(JSON.stringify(payload)),
  );
  const signature = await signValue(serialized, secret);
  return `${serialized}.${signature}`;
}

export async function decodeAdminSession(
  token: string | undefined,
  secret: string,
) {
  if (!token) {
    return null;
  }

  const [serialized, signature] = token.split(".");

  if (!serialized || !signature) {
    return null;
  }

  const expectedSignature = await signValue(serialized, secret);

  if (!safeCompare(signature, expectedSignature)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      new TextDecoder().decode(decodeBase64Url(serialized)),
    ) as AdminSessionPayload;

    if (!payload.email || payload.exp <= Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function getAdminSessionCookieName() {
  return ADMIN_SESSION_COOKIE;
}

export function getAdminSessionMaxAgeSeconds() {
  return ADMIN_SESSION_MAX_AGE_SECONDS;
}
