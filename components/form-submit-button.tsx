"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

type FormSubmitButtonProps = {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
};

export function FormSubmitButton({
  children,
  pendingLabel = "Saving...",
  className,
}: FormSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      className={cn(
        "inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#0e6b57] px-5 text-sm font-semibold text-white transition hover:bg-[#0a4e40] disabled:cursor-not-allowed disabled:opacity-70",
        className,
      )}
      disabled={pending}
      type="submit"
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
