import { IconBox, type IconBoxProps } from "@/components/ui/icon-box";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: IconBoxProps["icon"];
  /** Warna kotak ikon */
  tone?: IconBoxProps["tone"];
  /** Keterangan di bawah nilai */
  helper?: React.ReactNode;
  /** Rincian nilai di bagian bawah kartu, mis. Putra dan Putri */
  breakdown?: { label: string; value: number }[];
  /** "sm" untuk nilai berupa teks panjang, mis. nomor dokumen */
  valueSize?: "sm" | "lg";
  /** Menampilkan placeholder selagi nilai dimuat */
  loading?: boolean;
  /**
   * Menjadikan kartu tombol yang menyaring daftar di bawahnya menurut angka ini. Saringannya harus
   * menghasilkan jumlah baris yang sama dengan angkanya.
   */
  onClick?: () => void;
  /** Saringan kartu ini sedang dipakai; menekannya lagi melepasnya */
  active?: boolean;
  className?: string;
}

/**
 * Kartu satu angka ringkasan, dengan ikon, keterangan, dan rincian opsional. Dengan `onClick`
 * kartu menjadi tombol saring: tulisan "Tampilkan" menandai bahwa kartunya bisa ditekan, karena di
 * layar sentuh tidak ada tanda sorot.
 */
export function StatCard({
  label,
  value,
  icon,
  tone,
  helper,
  breakdown,
  valueSize = "lg",
  loading = false,
  onClick,
  active = false,
  className,
}: StatCardProps) {
  const Wrapper = onClick ? "button" : "div";
  return (
    <Wrapper
      {...(onClick ? { type: "button" as const, onClick, "aria-pressed": active } : {})}
      className={cn(
        "flex w-full min-w-0 flex-col gap-4 rounded-2xl bg-card p-4 text-left sm:p-5",
        onClick &&
          "cursor-pointer ring-2 ring-transparent transition-shadow ring-inset hover:ring-foreground/25 focus-visible:outline-none focus-visible:ring-ring",
        active && "ring-foreground hover:ring-foreground",
        className
      )}
    >
      <div className="flex w-full flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          {/* Boleh dua baris: di ponsel kartunya selebar setengah layar, dan label yang dipotong
              ("Tanpa Verifikasi Dua L…") tidak bisa dibaca utuh karena layar sentuh tanpa sorot. */}
          <p className="line-clamp-2 text-sm text-muted-foreground" title={label}>
            {label}
          </p>
          {icon ? <IconBox icon={icon} tone={tone} size="sm" className="hidden sm:flex" /> : null}
        </div>
        {loading ? (
          <Skeleton className={cn("w-20", valueSize === "lg" ? "my-2 h-9" : "my-1 h-5")} />
        ) : (
          <p className={cn("tabular-nums", valueSize === "lg" ? "judul mt-1 text-4xl" : "mt-1 text-base font-semibold")}>
            {typeof value === "number" ? formatNumber(value) : value}
          </p>
        )}
        {helper ? <p className="mt-2 text-xs text-pretty text-muted-foreground">{helper}</p> : null}
        {onClick ? (
          <p className="mt-2 text-xs font-semibold text-primary">{active ? "Tampilkan semua" : "Tampilkan"}</p>
        ) : null}
      </div>
      {breakdown && breakdown.length > 0 ? (
        <dl className="flex w-full gap-6 border-t border-border pt-3 text-xs">
          {breakdown.map((item) => (
            <div key={item.label} className="min-w-0">
              <dt className="truncate text-muted-foreground">{item.label}</dt>
              <dd className="font-semibold tabular-nums text-foreground">
                {loading ? <Skeleton className="my-0.5 h-3 w-8" /> : formatNumber(item.value)}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </Wrapper>
  );
}

export interface StatGridProps {
  /** Jumlah kolom di layar lebar */
  columns?: 3 | 4;
  className?: string;
  children: React.ReactNode;
}

/** Susunan kartu statistik: dua kolom di ponsel, satu baris di layar lebar. */
export function StatGrid({ columns = 4, className, children }: StatGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 max-sm:[&>:last-child:nth-child(odd)]:col-span-2",
        columns === 4 ? "xl:grid-cols-4" : "sm:grid-cols-3",
        className
      )}
    >
      {children}
    </div>
  );
}
