"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/utils";
import { FormSubmitButton } from "@/components/form-submit-button";

type ActivationFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
};

const initialState: ActionState = {
  ok: false,
};

const fields = [
  {
    name: "owner_name",
    label: "Owner name",
    type: "text",
    autoComplete: "name",
    required: true,
  },
  {
    name: "owner_phone",
    label: "Owner phone",
    type: "tel",
    autoComplete: "tel",
    required: true,
  },
  {
    name: "plate_number",
    label: "Plate number",
    type: "text",
    autoComplete: "off",
    required: true,
  },
  {
    name: "car_make",
    label: "Car make",
    type: "text",
    autoComplete: "off",
    required: false,
  },
  {
    name: "car_model",
    label: "Car model",
    type: "text",
    autoComplete: "off",
    required: false,
  },
  {
    name: "emergency_contact_name",
    label: "Emergency contact name",
    type: "text",
    autoComplete: "name",
    required: true,
  },
  {
    name: "emergency_contact_phone",
    label: "Emergency contact phone",
    type: "tel",
    autoComplete: "tel",
    required: true,
  },
] as const;

export function ActivationForm({ action }: ActivationFormProps) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const error = state.fieldErrors?.[field.name]?.[0];

          return (
            <label className="grid gap-2 text-sm font-medium" key={field.name}>
              <span className="text-[#17211d]">
                {field.label}
                {field.required ? (
                  <span className="text-[#b42318]"> *</span>
                ) : null}
              </span>
              <input
                autoComplete={field.autoComplete}
                className="min-h-12 rounded-lg border border-[#cfd8d2] bg-[#fbfcfb] px-4 text-base text-[#17211d] outline-none transition placeholder:text-[#97a49d] focus:border-[#0e6b57] focus:ring-4 focus:ring-[#0e6b57]/10"
                name={field.name}
                required={field.required}
                type={field.type}
              />
              {error ? (
                <span className="text-xs font-medium text-[#b42318]">
                  {error}
                </span>
              ) : null}
            </label>
          );
        })}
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

      <div className="grid gap-3">
        <FormSubmitButton pendingLabel="Activating sticker...">
          Activate sticker
        </FormSubmitButton>
        <p className="text-center text-xs leading-5 text-[#4f5f57]">
          The saved numbers power the call actions after activation. This page does not create a public owner profile.
        </p>
      </div>
    </form>
  );
}
