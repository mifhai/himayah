import { formatNumber } from "@/lib/formatters";
import { cn } from "@/lib/utils";

/**
 * Penghitung karakter isian teks: panjang sekarang dan batasnya, merah bila melewati batas.
 * Panjangnya dihitung dengan `textLength` dari `@/lib/text-limits`. Hubungkan `id`-nya ke
 * `aria-describedby` kontrolnya supaya pembaca layar ikut membacakannya.
 */
export function CharacterCount({
  id,
  length,
  limit,
  className,
}: {
  id?: string;
  length: number;
  limit: number;
  className?: string;
}) {
  const over = length > limit;
  return (
    <p
      id={id}
      className={cn(
        "shrink-0 text-xs tabular-nums",
        over ? "text-destructive" : "text-muted-foreground",
        className
      )}
    >
      <span aria-hidden>
        {formatNumber(length)}/{formatNumber(limit)}
      </span>
      <span className="sr-only">
        {formatNumber(length)} dari paling banyak {formatNumber(limit)} karakter
      </span>
    </p>
  );
}
