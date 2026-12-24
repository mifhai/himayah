import type { ReactNode } from "react";
import { TeksBernomor } from "@/components/features/himayah/teks-bernomor";

export interface BarisTugas {
  id: string;
  /** Gambar di kiri: payung waktu atau ikon */
  tanda: ReactNode;
  judul: string;
  detail?: string;
  /** Sudah lewat batas: rinciannya ditulis merah */
  lewat?: boolean;
  aksi: ReactNode;
}

/** Daftar yang harus dikerjakan, yang paling mendesak di atas. */
export function DaftarTugas({ label, tugas }: { label: string; tugas: BarisTugas[] }) {
  return (
    <ul aria-label={label} className="divide-y divide-border rounded-3xl bg-card px-4 sm:px-6">
      {tugas.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 sm:flex-nowrap sm:py-5">
          {item.tanda}
          <div className="min-w-0 flex-1 basis-48">
            <p className="text-base leading-snug font-semibold text-pretty">
              <TeksBernomor>{item.judul}</TeksBernomor>
            </p>
            {item.detail ? (
              <p className={item.lewat ? "mt-1 text-sm font-medium text-pretty text-danger" : "mt-1 text-sm text-pretty text-muted-foreground"}>{item.detail}</p>
            ) : null}
          </div>
          <div className="shrink-0 max-sm:ml-[4.5rem]">{item.aksi}</div>
        </li>
      ))}
    </ul>
  );
}
