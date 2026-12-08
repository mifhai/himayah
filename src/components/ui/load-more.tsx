import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/formatters";

export interface LoadMoreProps {
  /** Jumlah baris yang sudah tampil. */
  shown: number;
  /** Jumlah seluruhnya dari endpoint ringkasan, bila ada. */
  total?: number | null;
  /** Sebutan barisnya, mis. "santri". */
  noun: string;
  hasMore: boolean;
  loading?: boolean;
  onLoadMore: () => void;
}

/** Keterangan jumlah dan tombol "Muat berikutnya" di bawah daftar berkursor. */
export function LoadMore({ shown, total, noun, hasMore, loading = false, onLoadMore }: LoadMoreProps) {
  const known = typeof total === "number";
  const summary =
    known && !hasMore && shown >= total
      ? `Menampilkan semua ${formatNumber(total)} ${noun}`
      : known
        ? `Menampilkan ${formatNumber(shown)} dari ${formatNumber(total)} ${noun}`
        : `Menampilkan ${formatNumber(shown)} ${noun}`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs text-muted-foreground">{summary}</p>
      {hasMore ? (
        <Button type="button" variant="outline" loading={loading} onClick={onLoadMore}>
          Muat berikutnya
        </Button>
      ) : null}
    </div>
  );
}
