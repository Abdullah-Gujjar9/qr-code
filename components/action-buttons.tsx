"use client";

import { useState } from "react";
import { ReportForm } from "@/components/report-form";
import { cn, phoneToTel, type ActionState } from "@/lib/utils";

type ActionButtonsProps = {
  ownerPhone: string;
  emergencyPhone: string;
  reportAction: (
    state: ActionState,
    formData: FormData,
  ) => Promise<ActionState>;
};

type ActiveReport = "wrong_parking" | "accident" | null;

function PhoneIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
      <path
        d="M6.6 3.8 9.2 3c.8-.2 1.6.2 1.9 1l1 2.4c.3.7.1 1.5-.5 2l-1.2 1a11.5 11.5 0 0 0 4.2 4.2l1-1.2c.5-.6 1.3-.8 2-.5l2.4 1c.8.3 1.2 1.1 1 1.9l-.8 2.6c-.2.8-.9 1.3-1.7 1.3A15.3 15.3 0 0 1 3.3 5.5c0-.8.5-1.5 1.3-1.7Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
      <path
        d="M12 8v5m0 3.5h.01M10.3 4.5 3.4 17a2 2 0 0 0 1.8 3h13.6a2 2 0 0 0 1.8-3L13.7 4.5a2 2 0 0 0-3.4 0Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function ParkingIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
      <path
        d="M8 19V5h5.2a4.3 4.3 0 0 1 0 8.6H8m0 0h5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function IncidentIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24">
      <path
        d="M7 16h10m-8.5 0v2m7-2v2M5.5 12l1.1-3.4A2.3 2.3 0 0 1 8.8 7h6.4a2.3 2.3 0 0 1 2.2 1.6l1.1 3.4M4 12h16v4H4v-4Zm3-7 2 2m8-2-2 2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

const actionClass =
  "flex min-h-[4.75rem] w-full items-center justify-start gap-4 rounded-xl px-5 text-[1.05rem] font-semibold leading-tight shadow-sm transition focus:outline-none focus:ring-4 focus:ring-[#0e6b57]/15";

export function ActionButtons({
  ownerPhone,
  emergencyPhone,
  reportAction,
}: ActionButtonsProps) {
  const [activeReport, setActiveReport] = useState<ActiveReport>(null);
  const ownerHref = phoneToTel(ownerPhone);
  const emergencyHref = phoneToTel(emergencyPhone);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4">
        {ownerHref ? (
          <a
            className={cn(
              actionClass,
              "bg-[#0e6b57] text-white hover:bg-[#0a4e40]",
            )}
            href={ownerHref}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/15">
              <PhoneIcon />
            </span>
            Call Owner
          </a>
        ) : (
          <button
            className={cn(
              actionClass,
              "cursor-not-allowed bg-[#95ada5] text-white opacity-70",
            )}
            disabled
            type="button"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/15">
              <PhoneIcon />
            </span>
            Call Owner
          </button>
        )}

        {emergencyHref ? (
          <a
            className={cn(
              actionClass,
              "border border-[#b8d8ca] bg-white text-[#0e5f4e] hover:bg-[#eef8f4]",
            )}
            href={emergencyHref}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#e5f5ee]">
              <AlertIcon />
            </span>
            Call Emergency Contact
          </a>
        ) : (
          <button
            className={cn(
              actionClass,
              "cursor-not-allowed border border-[#d7ddd8] bg-white text-[#6b7c74] opacity-70",
            )}
            disabled
            type="button"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#e5f5ee]">
              <AlertIcon />
            </span>
            Call Emergency Contact
          </button>
        )}
        <button
          className={cn(
            actionClass,
            activeReport === "wrong_parking"
              ? "bg-[#fff3df] text-[#8a4a04]"
              : "border border-[#e7d4b4] bg-white text-[#8a4a04] hover:bg-[#fff8ec]",
          )}
          onClick={() =>
            setActiveReport((current) =>
              current === "wrong_parking" ? null : "wrong_parking",
            )
          }
          aria-pressed={activeReport === "wrong_parking"}
          type="button"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#fff3df]">
            <ParkingIcon />
          </span>
          Report Wrong Parking
        </button>
        <button
          className={cn(
            actionClass,
            activeReport === "accident"
              ? "bg-[#fff0ed] text-[#b42318]"
              : "border border-[#efc8c2] bg-white text-[#b42318] hover:bg-[#fff5f3]",
          )}
          onClick={() =>
            setActiveReport((current) =>
              current === "accident" ? null : "accident",
            )
          }
          aria-pressed={activeReport === "accident"}
          type="button"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#fff0ed]">
            <IncidentIcon />
          </span>
          Report Accident
        </button>
      </div>

      {activeReport === "wrong_parking" ? (
        <ReportForm
          action={reportAction}
          message="Send a short parking report for this sticker."
          onSuccess={() => setActiveReport(null)}
          reportType="wrong_parking"
          title="Report Wrong Parking"
        />
      ) : null}

      {activeReport === "accident" ? (
        <ReportForm
          action={reportAction}
          message="Send an accident report for this sticker."
          onSuccess={() => setActiveReport(null)}
          reportType="accident"
          title="Report Accident"
        />
      ) : null}
    </div>
  );
}
