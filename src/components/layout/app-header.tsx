import Link from "next/link";
import type { ReactNode } from "react";
import { AccountMenu } from "@/components/layout/account-menu";
import { AppLogo } from "@/components/layout/app-logo";
import { cn } from "@/lib/utils";

/** Kepala halaman dasbor di ponsel dan tablet. Di layar lebar logo dan akunnya ada di menu samping. */
export function AppHeader({ actions, className }: { actions?: ReactNode; className?: string }) {
  return (
    <header className={cn("flex h-16 items-center justify-between gap-3 px-4 sm:px-6", className)}>
      <Link href="/dashboard" aria-label="HIMAYAH, ke halaman awal" className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <AppLogo eager decorative className="h-8" />
      </Link>
      <div className="flex min-w-0 items-center gap-2">
        {actions}
        <AccountMenu variant="avatar" />
      </div>
    </header>
  );
}
