"use client";

import { useActionState, useEffect } from "react";
import type { ActionState } from "@/lib/utils";
import { FormSubmitButton } from "@/components/form-submit-button";

type ReportFormProps = {
  reportType: "wrong_parking" | "accident";
  title: string;
  message: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  onSuccess?: () => void;
};

const initialState: ActionState = {
  ok: false,
};

export function ReportForm({
  reportType,
  title,
  message,
  action,
  onSuccess,
}: ReportFormProps) {
  const [state, formAction] = useActionState(action, initialState);

  useEffect(() => {
    if (state.ok) {
      onSuccess?.();
    }
  }, [onSuccess, state.ok]);

  return (
    <form
      action={formAction}
      className="rounded-xl border border-[#d7ddd8] bg-white p-4 shadow-sm"
    >
      <input name="report_type" type="hidden" value={reportType} />
      <div>
        <h2 className="text-lg font-semibold text-[#17211d]">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-[#4f5f57]">{message}</p>
      </div>

      <div className="mt-4 grid gap-4">
        <label className="grid gap-2 text-sm font-medium text-[#17211d]">
          Note optional
          <textarea
            className="min-h-28 resize-y rounded-lg border border-[#cfd8d2] bg-[#fbfcfb] px-4 py-3 text-base text-[#17211d] outline-none transition placeholder:text-[#97a49d] focus:border-[#0e6b57] focus:ring-4 focus:ring-[#0e6b57]/10"
            maxLength={500}
            name="note"
            placeholder="Short details that may help the owner respond."
          />
          {state.fieldErrors?.note?.[0] ? (
            <span className="text-xs font-medium text-[#b42318]">
              {state.fieldErrors.note[0]}
            </span>
          ) : null}
        </label>

        <label className="grid gap-2 text-sm font-medium text-[#17211d]">
          Your phone optional
          <input
            className="min-h-12 rounded-lg border border-[#cfd8d2] bg-[#fbfcfb] px-4 text-base text-[#17211d] outline-none transition placeholder:text-[#97a49d] focus:border-[#0e6b57] focus:ring-4 focus:ring-[#0e6b57]/10"
            name="reporter_phone"
            placeholder="Only if you want the owner to call back."
            type="tel"
          />
          {state.fieldErrors?.reporter_phone?.[0] ? (
            <span className="text-xs font-medium text-[#b42318]">
              {state.fieldErrors.reporter_phone[0]}
            </span>
          ) : null}
        </label>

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

        <FormSubmitButton pendingLabel="Submitting report...">
          Submit report
        </FormSubmitButton>
      </div>
    </form>
  );
}
