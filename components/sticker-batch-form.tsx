"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FormSubmitButton } from "@/components/form-submit-button";
import type { ActionState } from "@/lib/utils";

type StickerBatchFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
};

const initialState: ActionState = {
  ok: false,
};

export function StickerBatchForm({ action }: StickerBatchFormProps) {
  const [state, formAction] = useActionState(action, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.ok) {
      router.refresh();
    }
  }, [router, state.ok]);

  return (
    <section className="grid gap-4 rounded-2xl border border-[#d7ddd8] bg-white p-6 shadow-sm">
      <div className="grid gap-2">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0e6b57]">
          Bulk generator
        </p>
        <h2 className="text-2xl font-bold text-[#17211d]">
          Generate sticker batches
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-[#4f5f57]">
          Create unused sticker rows in Supabase with sequential serial numbers and unique QR tokens.
        </p>
      </div>

      <form action={formAction} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,220px)_1fr] sm:items-end">
          <label className="grid gap-2 text-sm font-medium">
            <span className="text-[#17211d]">Quantity</span>
            <input
              className="min-h-12 rounded-lg border border-[#cfd8d2] bg-[#fbfcfb] px-4 text-base text-[#17211d] outline-none transition placeholder:text-[#97a49d] focus:border-[#0e6b57] focus:ring-4 focus:ring-[#0e6b57]/10"
              defaultValue="10"
              inputMode="numeric"
              max={500}
              min={1}
              name="quantity"
              placeholder="10"
              required
              type="number"
            />
            {state.fieldErrors?.quantity?.[0] ? (
              <span className="text-xs font-medium text-[#b42318]">
                {state.fieldErrors.quantity[0]}
              </span>
            ) : null}
          </label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <FormSubmitButton
              className="sm:w-auto"
              pendingLabel="Generating stickers..."
            >
              Generate batch
            </FormSubmitButton>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#cfd8d2] bg-[#f7faf8] px-5 text-sm font-semibold text-[#1e322b] transition hover:bg-[#eef4f0]"
              href="/admin/stickers/export"
            >
              Export CSV
            </Link>
          </div>
        </div>

        {state.message ? (
          <p
            className={
              state.ok
                ? "rounded-lg bg-[#e7f4ed] px-4 py-3 text-sm font-medium text-[#0a5a49]"
                : "rounded-lg bg-[#fff1ee] px-4 py-3 text-sm font-medium text-[#b42318]"
            }
          >
            {state.message}
          </p>
        ) : null}

        <p className="text-xs leading-5 text-[#4f5f57]">
          Try quantities like 10, 50, or 100. Tokens use non-ambiguous uppercase letters and numbers only.
        </p>
      </form>
    </section>
  );
}
