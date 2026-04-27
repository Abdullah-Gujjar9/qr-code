import Link from "next/link";

type EmptyStateProps = {
  title: string;
  message: string;
  href?: string;
  actionLabel?: string;
};

export function EmptyState({
  title,
  message,
  href,
  actionLabel,
}: EmptyStateProps) {
  return (
    <section className="rounded-xl border border-[#dbe5df] bg-white p-6 text-center shadow-sm">
      <p className="text-lg font-semibold text-[#17211d]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#62716a]">
        {message}
      </p>
      {href && actionLabel ? (
        <Link
          href={href}
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0e6b57] px-5 text-sm font-semibold text-white transition hover:bg-[#0a4e40]"
        >
          {actionLabel}
        </Link>
      ) : null}
    </section>
  );
}
