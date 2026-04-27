"use server";

import { redirect } from "next/navigation";
import {
  clearAdminSession,
  createAdminSession,
  hasAdminAuthConfig,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import type { ActionState } from "@/lib/utils";

export async function signInAdmin(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!hasAdminAuthConfig()) {
    return {
      ok: false,
      message: "Admin authentication is not configured yet.",
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      ok: false,
      message: "Enter your admin email and password.",
    };
  }

  if (!verifyAdminCredentials(email, password)) {
    return {
      ok: false,
      message: "The admin credentials are not valid.",
    };
  }

  await createAdminSession(email);
  redirect("/admin");
}

export async function signOutAdmin() {
  await clearAdminSession();
  redirect("/admin/login");
}
