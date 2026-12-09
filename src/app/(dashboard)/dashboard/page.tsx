import type { Metadata } from "next";
import Link from "next/link";
import { DashboardIcon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Dasbor" };

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dasbor" description="Ringkasan SIRAMA." />
      <Card>
        <EmptyState icon={DashboardIcon} title="Dasbor masih kosong" className="p-10">
          Fondasi tampilan sudah siap. Tambahkan modul di <code>src/app/(dashboard)</code> dan daftarkan
          menunya di <code>src/lib/constants/navigation.ts</code>. Katalog komponen ada di{" "}
          <Link href="/ui-kit" className="font-medium text-primary underline-offset-4 hover:underline">/ui-kit</Link>.
        </EmptyState>
      </Card>
    </>
  );
}
