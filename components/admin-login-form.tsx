"use client";

import { useActionState } from "react";
import { FormSubmitButton } from "@/components/form-submit-button";
import type { ActionState } from "@/lib/utils";

type AdminLoginFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
};

const initialState: ActionState = {
  ok: false,
};

export function AdminLoginForm({ action }: AdminLoginFormProps) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="grid gap-4">
      <label className="grid gap-2 text-sm font-medium text-[#17211d]">
        Admin email
        <input
          autoComplete="email"
          className="min-h-12 rounded-lg border border-[#cfd8d2] bg-[#fbfcfb] px-4 text-base text-[#17211d] outline-none transition placeholder:text-[#97a49d] focus:border-[#0e6b57] focus:ring-4 focus:ring-[#0e6b57]/10"
          name="email"
          placeholder="admin@yourdomain.com"
          required
          type="email"
        />
      </label>

      <label className="grid gap-2 text-sm font-medium text-[#17211d]">
        Password
        <input
          autoComplete="current-password"
          className="min-h-12 rounded-lg border border-[#cfd8d2] bg-[#fbfcfb] px-4 text-base text-[#17211d] outline-none transition placeholder:text-[#97a49d] focus:border-[#0e6b57] focus:ring-4 focus:ring-[#0e6b57]/10"
          name="password"
          required
          type="password"
        />
      </label>

      {state.message ? (
        <p className="rounded-lg bg-[#fff1ee] px-4 py-3 text-sm font-medium text-[#b42318]">
          {state.message}
        </p>
      ) : null}

      <FormSubmitButton pendingLabel="Signing in...">
        Sign in to admin
      </FormSubmitButton>
    </form>
  );
}
