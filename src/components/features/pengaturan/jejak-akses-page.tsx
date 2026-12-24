"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FeatureTag } from "@/components/features/himayah/feature-tag";
import { RoleGate } from "@/components/features/himayah/role-gate";
import { useHydrated } from "@/components/features/kasus/kasus-logic";
import { KasusSkeleton } from "@/components/features/kasus/kasus-shared";
import { AccountAvatar } from "@/components/layout/account-avatar";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { usePagination } from "@/hooks/use-pagination";
import { useCurrentUser } from "@/lib/auth/current-user";
import { formatDayId, formatClockId } from "@/lib/formatters";
import { JEJAK_AKSI_LABEL, useDirektori, useJejak, type JejakAkses, type JejakAksi } from "@/lib/himayah/demo-store";

/** Yang membuka nama ditandai, karena itu yang paling perlu diperiksa. */
const AKSI_TONE: Record<JejakAksi, "info" | "severe" | "muted" | "warning"> = {
  buka: "info",
  nama: "severe",
  "buka-nama-tim": "severe",
  ubah: "muted",
  pesan: "muted",
  keluar: "warning",
};

const AKSI_PILIHAN = (Object.keys(JEJAK_AKSI_LABEL) as JejakAksi[]).map((value) => ({ value, label: JEJAK_AKSI_LABEL[value] }));

export function JejakAksesPage() {
  return (
    <RoleGate route="/pengaturan/jejak-akses">
      <DaftarJejak />
    </RoleGate>
  );
}

/** Mengelompokkan catatan yang sudah urut waktu menurut harinya (WIB). */
function perHari(jejak: JejakAkses[]): { hari: string; isi: JejakAkses[] }[] {
  const hasil: { hari: string; isi: JejakAkses[] }[] = [];
  for (const item of jejak) {
    const hari = formatDayId(item.at);
    const terakhir = hasil.at(-1);
    if (terakhir?.hari === hari) terakhir.isi.push(item);
    else hasil.push({ hari, isi: [item] });
  }
  return hasil;
}

/**
 * Siapa membuka kasus apa (PRD bagian 5, fitur 12; juknis Bab VIII D2), terbaru di atas dan dikelompokkan per hari. Tidak
 * bisa diubah atau dihapus. Admin Ditjen tidak boleh membaca kasus, jadi keterangannya disembunyikan darinya: ia
 * memeriksa siapa dan kapan, bukan isinya.
 */
function DaftarJejak() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const jejak = useJejak();
  const { akunById, lembagaById } = useDirektori();
  const [aksi, setAksi] = useState<FilterValue<JejakAksi>>(FILTER_ALL);
  const [cari, setCari] = useState("");
  const admin = user.role === "admin";

  const cocok = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    return jejak
      .filter((item) => aksi === FILTER_ALL || item.aksi === aksi)
      .filter((item) => !kata || `${akunById(item.akunId)?.nama ?? ""} ${lembagaById(akunById(item.akunId)?.lembagaId)?.singkat ?? ""} ${item.kasusId}`.toLowerCase().includes(kata))
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  }, [jejak, aksi, cari, akunById, lembagaById]);
  const { pageItems, pagination } = usePagination(cocok, 25);

  if (!hydrated) return <KasusSkeleton />;
  return (
    <>
      <PageHeader
        title="Jejak Akses"
        description={
          admin
            ? "Siapa membuka kasus apa dan kapan. Isi kasus dan keterangannya tidak ditampilkan kepada admin."
            : "Siapa membuka kasus apa dan kapan. Catatannya tidak bisa diubah atau dihapus."
        }
        titleBadge={<FeatureTag ids={[12]} />}
      />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <FilterSelect value={aksi} onChange={setAksi} options={AKSI_PILIHAN} allLabel="Semua tindakan" label="Saring tindakan" className="w-full sm:w-64" />
          <SearchInput value={cari} onChange={setCari} placeholder="Cari nama, lembaga, atau nomor kasus…" label="Cari jejak akses" className="w-auto min-w-40" />
        </div>

        {pageItems.length ? (
          perHari(pageItems).map(({ hari, isi }) => (
            <section key={hari} aria-label={hari} className="grid grid-cols-1 gap-x-10 gap-y-4 xl:grid-cols-[13rem_minmax(0,1fr)]">
              <h2 className="judul text-xl leading-tight xl:pt-6">{hari}</h2>
              <ol className="divide-y divide-border rounded-3xl bg-card px-5 sm:px-6">
                {isi.map((item) => {
                  const akun = akunById(item.akunId);
                  return (
                    <li key={item.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 py-4 sm:flex-nowrap">
                      <span className="judul w-14 shrink-0 pt-2 text-lg tabular-nums">{formatClockId(item.at)}</span>
                      <AccountAvatar avatar="" initials={akun?.initials ?? "?"} size={40} />
                      <div className="min-w-0 flex-1 basis-40">
                        <p className="text-base leading-snug font-semibold">{akun?.nama ?? "Akun dihapus"}</p>
                        <p className="text-sm text-muted-foreground">{lembagaById(akun?.lembagaId)?.singkat}</p>
                      </div>
                      <div className="min-w-0 flex-1 basis-56 max-sm:pl-18">
                        <p className="flex flex-wrap items-center gap-2">
                          <Badge variant={AKSI_TONE[item.aksi]}>{JEJAK_AKSI_LABEL[item.aksi]}</Badge>
                          {admin ? (
                            <span className="text-sm font-semibold">{item.kasusId}</span>
                          ) : (
                            <Link href={`/kasus/${item.kasusId}`} className="rounded-sm text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                              {item.kasusId}
                            </Link>
                          )}
                        </p>
                        {item.catatan && !admin ? <p className="mt-1 text-sm text-pretty text-muted-foreground">{item.catatan}</p> : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))
        ) : (
          <EmptyState
            framed
            action={
              jejak.length ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setAksi(FILTER_ALL);
                    setCari("");
                  }}
                >
                  Atur ulang saringan
                </Button>
              ) : undefined
            }
          >
            {jejak.length ? "Tidak ada catatan yang cocok dengan saringan." : "Belum ada kasus yang dibuka."}
          </EmptyState>
        )}
        <Pagination {...pagination} />
      </div>
    </>
  );
}
