import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { timingSafeEqual } from "node:crypto";
import {
  decodeAdminSession,
  encodeAdminSession,
  getAdminSessionCookieName,
  getAdminSessionMaxAgeSeconds,
  readAdminSessionConfig,
} from "@/lib/admin-session";

function readAdminConfig() {
  const sessionConfig = readAdminSessionConfig();

  return {
    email: sessionConfig.email,
    password: process.env.ADMIN_PASSWORD ?? "",
    sessionSecret: sessionConfig.sessionSecret,
  };
}

function safeCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function hasAdminAuthConfig() {
  const { email, password, sessionSecret } = readAdminConfig();
  return Boolean(email && password && sessionSecret);
}

export function getAdminAuthConfigError() {
  const { email, password, sessionSecret } = readAdminConfig();
  const missing: string[] = [];

  if (!email) {
    missing.push("ADMIN_EMAIL");
  }

  if (!password) {
    missing.push("ADMIN_PASSWORD");
  }

  if (!sessionSecret) {
    missing.push("ADMIN_SESSION_SECRET");
  }

  if (missing.length === 0) {
    return null;
  }

  return `Missing admin authentication environment variables: ${missing.join(", ")}.`;
}

export function verifyAdminCredentials(email: string, password: string) {
  const config = readAdminConfig();
  const normalizedEmail = email.trim().toLowerCase();

  return (
    safeCompare(normalizedEmail, config.email) &&
    safeCompare(password, config.password)
  );
}

export async function createAdminSession(email: string) {
  const { sessionSecret } = readAdminConfig();
  const cookieStore = await cookies();
  const token = await encodeAdminSession(
    {
      email: email.trim().toLowerCase(),
      exp: Date.now() + getAdminSessionMaxAgeSeconds() * 1000,
    },
    sessionSecret,
  );

  cookieStore.set(getAdminSessionCookieName(), token, {
    httpOnly: true,
    maxAge: getAdminSessionMaxAgeSeconds(),
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearAdminSession() {
  const cookieStore = await cookies();

  cookieStore.set(getAdminSessionCookieName(), "", {
    httpOnly: true,
    maxAge: 0,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export async function getAdminSession() {
  const { email, sessionSecret } = readAdminConfig();

  if (!email || !sessionSecret) {
    return null;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(getAdminSessionCookieName())?.value;
  const payload = await decodeAdminSession(token, sessionSecret);

  if (!payload || payload.email !== email) {
    return null;
  }

  return payload;
}

export async function requireAdminSession() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  return session;
}
