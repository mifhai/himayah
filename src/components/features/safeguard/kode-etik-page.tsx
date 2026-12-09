"use client";

import { RoleGate } from "@/components/features/himayah/role-gate";
import { KodeEtikAdmin } from "@/components/features/safeguard/kode-etik-admin";
import { PaktaSaya } from "@/components/features/safeguard/pakta-saya";
import { useCurrentUser } from "@/lib/auth/current-user";

/**
 * GD-3. Pimpinan, operator, dan Ketua Satgas mengelola tanda tangan seluruh personel; personel dan anggota Satgas
 * hanya melihat pakta miliknya sendiri (menu "Pakta Saya").
 */
export function KodeEtikPage() {
  return (
    <RoleGate route="/safeguard/kode-etik">
      <KodeEtikView />
    </RoleGate>
  );
}

function KodeEtikView() {
  const { role } = useCurrentUser();
  return role === "personel" || role === "anggota_satgas" ? <PaktaSaya /> : <KodeEtikAdmin />;
}
