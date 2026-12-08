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
        "flex w-full min-w-0 flex-col gap-3 rounded-2xl border border-border/50 bg-card p-3 text-left sm:p-4",
        onClick &&
          "cursor-pointer transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active && "border-primary bg-primary-50/50 hover:border-primary",
        className
      )}
    >
      <div className="flex w-full items-start justify-between gap-3">
        <div className="min-w-0">
          {/* Boleh dua baris: di ponsel kartunya selebar setengah layar, dan label yang dipotong
              ("Tanpa Verifikasi Dua L…") tidak bisa dibaca utuh karena layar sentuh tanpa sorot. */}
          <p className="line-clamp-2 text-xs text-muted-foreground" title={label}>
            {label}
          </p>
          {loading ? (
            <Skeleton className={cn("w-20", valueSize === "lg" ? "my-1 h-5" : "my-0.5 h-4")} />
          ) : (
            <p
              className={cn(
                "font-semibold tabular-nums",
                valueSize === "lg" ? "text-lg" : "text-sm"
              )}
            >
              {typeof value === "number" ? formatNumber(value) : value}
            </p>
          )}
          {helper ? (
            <p className="text-xs text-muted-foreground">{helper}</p>
          ) : null}
          {onClick ? (
            <p className="mt-0.5 text-xs font-medium text-primary-700">
              {active ? "Tampilkan semua" : "Tampilkan"}
            </p>
          ) : null}
        </div>
        {icon ? (
          <IconBox icon={icon} tone={tone} size="lg" className="hidden sm:flex" />
        ) : null}
      </div>
      {breakdown && breakdown.length > 0 ? (
        <div className="mt-auto space-y-3">
          <div
            className="mx-auto h-px w-full bg-gradient-to-l from-transparent via-border to-transparent"
            aria-hidden
          />
          <div className="flex w-full gap-2 text-center text-xs">
            {breakdown.map((item) => (
              <div
                key={item.label}
                className="flex min-w-0 flex-1 flex-col items-center"
              >
                <span className="truncate text-muted-foreground">{item.label}</span>
                {loading ? (
                  <Skeleton className="my-0.5 h-3 w-8" />
                ) : (
                  <span className="font-medium tabular-nums text-foreground">
                    {formatNumber(item.value)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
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
