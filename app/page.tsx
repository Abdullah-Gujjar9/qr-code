import Link from "next/link";
import { PageShell } from "@/components/page-shell";

const SAMPLE_TOKEN = "AB12XY9";

const steps = [
  {
    title: "1. First scan activates the sticker",
    body: "The owner saves owner details, vehicle details, and an emergency contact for that sticker.",
  },
  {
    title: "2. Later scans show the live actions",
    body: "The QR page becomes an action screen with Call Owner, Call Emergency Contact, Report Wrong Parking, and Report Accident.",
  },
  {
    title: "3. Reports appear in admin",
    body: "Wrong parking and accident submissions are written to Supabase and visible in /admin/reports.",
  },
];

export default function Home() {
  return (
    <PageShell>
      <section className="grid gap-5 rounded-2xl border border-[#d7ddd8] bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-3">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0e6b57]">
            Vehicle QR sticker system
          </p>
          <h1 className="max-w-3xl text-3xl font-bold leading-tight text-[#17211d] sm:text-4xl">
            Sell the sticker first. First scan activates it. Later scans help people reach the driver fast.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-[#4f5f57]">
            This product is designed for real parking, incident, and emergency-contact situations. The QR route is the main product, and the public page stays focused on fast utility instead of owner profiles.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0e6b57] px-5 text-sm font-semibold text-white transition hover:bg-[#0a4e40]"
            href={`/qr/${SAMPLE_TOKEN}`}
          >
            Open sample QR: {SAMPLE_TOKEN}
          </Link>
          <Link
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#cfd8d2] bg-[#f7faf8] px-5 text-sm font-semibold text-[#1e322b] transition hover:bg-[#eef4f0]"
            href="/admin"
          >
            Open admin
          </Link>
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl border border-[#d7ddd8] bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0e6b57]">
            Core product flow
          </p>
          <h2 className="text-2xl font-bold text-[#17211d]">
            The sticker lifecycle
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <article className="rounded-xl border border-[#e3e8e4] bg-[#f8faf8] p-4">
            <p className="text-sm font-semibold text-[#17211d]">
              1. Print and sell
            </p>
            <p className="mt-1 text-sm leading-6 text-[#4f5f57]">
              Admin generates unique sticker inventory, exports CSV, and prints QR labels before sale.
            </p>
          </article>
          <article className="rounded-xl border border-[#e3e8e4] bg-[#f8faf8] p-4">
            <p className="text-sm font-semibold text-[#17211d]">
              2. Owner activates
            </p>
            <p className="mt-1 text-sm leading-6 text-[#4f5f57]">
              The first scan links one sticker to one vehicle with owner and emergency contact details.
            </p>
          </article>
          <article className="rounded-xl border border-[#e3e8e4] bg-[#f8faf8] p-4">
            <p className="text-sm font-semibold text-[#17211d]">
              3. Public uses later
            </p>
            <p className="mt-1 text-sm leading-6 text-[#4f5f57]">
              Future scans open the assistance page with call and incident-reporting actions only.
            </p>
          </article>
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl border border-[#d7ddd8] bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0e6b57]">
            How it works
          </p>
          <h2 className="text-2xl font-bold text-[#17211d]">Three steps</h2>
        </div>

        <ol className="grid gap-3">
          {steps.map((step) => (
            <li
              className="rounded-xl border border-[#e3e8e4] bg-[#f8faf8] p-4"
              key={step.title}
            >
              <p className="text-sm font-semibold text-[#17211d]">{step.title}</p>
              <p className="mt-1 text-sm leading-6 text-[#4f5f57]">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </PageShell>
  );
}
