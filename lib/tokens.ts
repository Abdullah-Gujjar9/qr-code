const TOKEN_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MIN_TOKEN_LENGTH = 7;
const MAX_TOKEN_LENGTH = 10;
const DEFAULT_TOKEN_LENGTH = 8;
const SERIAL_PREFIX = "VQR";

function randomIndex(max: number) {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0] % max;
}

export function clampStickerTokenLength(length = DEFAULT_TOKEN_LENGTH) {
  return Math.min(MAX_TOKEN_LENGTH, Math.max(MIN_TOKEN_LENGTH, length));
}

export function generateStickerToken(length = DEFAULT_TOKEN_LENGTH) {
  const safeLength = clampStickerTokenLength(length);
  let token = "";

  for (let index = 0; index < safeLength; index += 1) {
    token += TOKEN_ALPHABET[randomIndex(TOKEN_ALPHABET.length)];
  }

  return token;
}

export function generateUniqueStickerTokens(input: {
  quantity: number;
  length?: number;
  existingTokens?: Iterable<string>;
}) {
  const seen = new Set(input.existingTokens ?? []);
  const tokens: string[] = [];
  const maxAttempts = Math.max(input.quantity * 25, 100);
  let attempts = 0;

  while (tokens.length < input.quantity) {
    if (attempts >= maxAttempts) {
      throw new Error("Could not generate enough unique sticker tokens.");
    }

    attempts += 1;

    const token = generateStickerToken(input.length);

    if (seen.has(token)) {
      continue;
    }

    seen.add(token);
    tokens.push(token);
  }

  return tokens;
}

export function normalizeToken(token: string) {
  return token.trim().toUpperCase();
}

export function formatStickerSerial(sequence: number) {
  const numeric = Math.max(1, Math.floor(sequence));
  const digits = Math.max(4, String(numeric).length);
  return `${SERIAL_PREFIX}-${String(numeric).padStart(digits, "0")}`;
}

export function parseStickerSerial(serialNumber: string | null | undefined) {
  const match = serialNumber?.trim().match(/^VQR-(\d+)$/i);
  return match ? Number(match[1]) : null;
}

export function buildStickerQrPath(token: string) {
  return `/qr/${normalizeToken(token)}`;
}

export function buildStickerQrUrl(origin: string, token: string) {
  return new URL(buildStickerQrPath(token), origin).toString();
}
