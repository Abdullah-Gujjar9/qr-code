import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types";

let cachedClient: SupabaseClient<Database> | null = null;

type SupabaseRuntimeError = {
  code?: string | null;
  message?: string | null;
};

function hasLocalEnvFile() {
  return existsSync(join(process.cwd(), ".env.local"));
}

function readSupabaseEnv() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "",
    serviceRoleKey,
  };
}

export function hasSupabaseConfig() {
  const { url, serviceRoleKey } = readSupabaseEnv();
  return Boolean(url && serviceRoleKey);
}

export function getSupabaseConfigError() {
  const { url, serviceRoleKey } = readSupabaseEnv();
  const missing: string[] = [];

  if (!url) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  }

  if (!serviceRoleKey) {
    missing.push("SUPABASE_SERVICE_ROLE_KEY");
  }

  if (missing.length === 0) {
    return null;
  }

  const setupHint = hasLocalEnvFile()
    ? "Check `.env.local`, then restart `npm run dev` after changing environment variables."
    : "Create `.env.local` from `.env.example` or `.env.local.example`. Next.js does not load the example files at runtime.";

  return `${setupHint} Missing Supabase environment variables: ${missing.join(", ")}.`;
}

function readSupabaseRuntimeError(error: unknown): SupabaseRuntimeError {
  if (!error || typeof error !== "object") {
    return {};
  }

  const maybeError = error as SupabaseRuntimeError;

  return {
    code: typeof maybeError.code === "string" ? maybeError.code : null,
    message: typeof maybeError.message === "string" ? maybeError.message : null,
  };
}

export function getSupabaseRuntimeErrorMessage(
  error: unknown,
  fallback: string,
) {
  const { code, message } = readSupabaseRuntimeError(error);

  if (code === "42703") {
    return `Your Supabase schema is outdated. ${message ?? "A required column is missing."} Run supabase/schema.sql against this project, then refresh the page.`;
  }

  if (code === "42P01") {
    return `Your Supabase schema is incomplete. ${message ?? "A required table is missing."} Run supabase/schema.sql and supabase/seed.sql against this project, then refresh the page.`;
  }

  if (message?.includes("fetch failed")) {
    return "The app could not reach Supabase. Check the project URL, service role key, and whether the server can make outbound requests.";
  }

  return fallback;
}

export function getSupabaseServerClient() {
  const { url, serviceRoleKey } = readSupabaseEnv();

  if (!url || !serviceRoleKey) {
    throw new Error(
      getSupabaseConfigError() ??
        "Missing Supabase environment variables. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  if (!cachedClient) {
    cachedClient = createClient<Database>(url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      db: {
        schema: "public",
      },
    });
  }

  return cachedClient;
}
