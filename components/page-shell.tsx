import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageShellProps = {
  children: ReactNode;
  className?: string;
  showNav?: boolean;
};

export function PageShell({
  children,
  className,
  showNav = true,
}: PageShellProps) {
  return (
    <main className={cn("min-h-screen px-4 py-5 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        {showNav ? (
          <header className="flex items-center justify-between gap-4 rounded-2xl border border-[#d7ddd8] bg-white px-4 py-3 shadow-sm">
            <Link href="/" className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#0e6b57] text-sm font-bold text-white">
                QR
              </span>
              <span className="text-sm font-semibold text-[#17211d]">
                Vehicle QR Utility
              </span>
            </Link>
            <nav className="flex items-center gap-3 text-sm font-medium text-[#62716a]">
              <Link className="hover:text-[#17211d]" href="/">
                Home
              </Link>
              <Link className="hover:text-[#17211d]" href="/admin">
                Admin
              </Link>
            </nav>
          </header>
        ) : null}
        {children}
      </div>
    </main>
  );
}
