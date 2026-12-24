import Link from "next/link";
import { nadaTahap, PayungTahap } from "@/components/features/himayah/payung-tahap";
import { tempatKasus } from "@/components/features/kasus/kasus-logic";
import { SectionHeader } from "@/components/ui/section-header";
import type { KasusTerlihat } from "@/lib/himayah/demo-store";
import { TAHAP, statusKasus, teksTenggat, usulJalur } from "@/lib/himayah/kasus";
import { tahapDitulis } from "@/lib/himayah/tugas";
import { cn } from "@/lib/utils";

/**
 * Letak semua kasus yang belum selesai di lima tahap, di bawah tepi payung. Warna tiap lengkung mengikuti kasus yang
 * paling mendesak di tahap itu.
 */
export function PetaTahap({ daftar }: { daftar: KasusTerlihat[] }) {
  const isi = daftar.map(({ kasus }) => ({ kasus, tahap: tahapDitulis(kasus) }));
  const berat = daftar.filter(({ kasus }) => (kasus.jalur ?? usulJalur(kasus).jalur) === "berat").length;

  return (
    <section aria-label="Kasus menurut tahap">
      <SectionHeader title="Kasus menurut tahap" description={`${daftar.length} kasus belum selesai, ${berat} di jalur berat.`} />
      <ol className="mt-5 grid gap-y-5 overflow-hidden rounded-t-xl rounded-b-3xl bg-card pb-5 max-md:px-4 max-md:pt-5 md:grid-cols-5 md:gap-x-0.5">
        {TAHAP.map((item) => {
          const kasusnya = isi
            .filter(({ tahap }) => tahap?.id === item.id)
            .sort((a, b) => (a.tahap?.dueAt ? Date.parse(a.tahap.dueAt) : Infinity) - (b.tahap?.dueAt ? Date.parse(b.tahap.dueAt) : Infinity));
          const nada = kasusnya.map(({ tahap }) => nadaTahap(tahap));
          const warna = nada.includes("lewat")
            ? "bg-payung-koral text-payung-koral-teks"
            : nada.includes("segera")
              ? "bg-payung-emas text-warning-solid-foreground"
              : kasusnya.length
                ? "bg-payung-hijau text-white"
                : "bg-muted text-muted-foreground";
          return (
            <li key={item.id} className="max-md:grid max-md:grid-cols-[3.75rem_minmax(0,1fr)] max-md:gap-x-4">
              <p
                className={cn(
                  "judul flex h-12 items-start justify-center rounded-b-[50%_100%] pt-1.5 text-2xl max-md:rounded-t-lg md:h-20 md:pt-3 md:text-4xl",
                  warna
                )}
              >
                {kasusnya.length}
                <span className="sr-only"> kasus</span>
              </p>
              <div className="md:px-3 md:pt-4">
                <h3 className="text-base leading-snug font-semibold md:text-center">{item.judul}</h3>
                <p className="text-xs text-muted-foreground md:text-center">{item.batas}</p>
                {kasusnya.length ? (
                  <ul className="mt-2 max-md:-mx-2 md:mt-4 md:space-y-1">
                    {kasusnya.map(({ kasus, tahap }) => (
                      <li key={kasus.id}>
                        <Link
                          href={statusKasus(kasus) === "baru" ? "/laporan" : `/kasus/${kasus.id}`}
                          title={tempatKasus(kasus).nama}
                          className="flex items-center gap-2.5 rounded-xl px-2 py-2 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <PayungTahap tahap={tahap} ukuran="xs" />
                          <span className="min-w-0 text-sm leading-tight">
                            <span className="block font-semibold">{kasus.id}</span>
                            {tahap ? (
                              <span className={cn("block text-xs", tahap.overdue ? "font-medium text-danger" : "text-muted-foreground")}>{teksTenggat(tahap)}</span>
                            ) : null}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
