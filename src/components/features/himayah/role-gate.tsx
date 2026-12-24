"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon, LockIcon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useCurrentUser } from "@/lib/auth/current-user";
import { canOpen, type AppRoute } from "@/lib/himayah/roles";

/**
 * Menutup halaman yang tidak boleh dibuka akun ini, juga bila alamatnya diketik langsung. Menu samping memakai aturan
 * yang sama (`canOpen`), jadi halaman yang tertutup tidak tampil di menu.
 */
export function RoleGate({ route, children }: { route: AppRoute; children: ReactNode }) {
  const user = useCurrentUser();
  if (canOpen(user, route)) return <>{children}</>;

  return (
    <>
      <PageHeader title="Halaman tidak tersedia" />
      <Card>
        <EmptyState
          icon={LockIcon}
          title="Halaman ini tidak dibuka untuk akun Anda"
          className="p-10"
          action={
            <Button asChild>
              <Link href="/dashboard">
                <ArrowLeftIcon size={16} />
                Kembali ke halaman awal
              </Link>
            </Button>
          }
        >
          Anda masuk sebagai {user.roleLabel}. Pilih akun lain di menu Prototipe untuk melihat halaman ini.
        </EmptyState>
      </Card>
    </>
  );
}
