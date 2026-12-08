import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

export interface InfoRowProps {
  label: string;
  /** Tanda kecil di samping label, mis. ikon untuk isian yang berubah lewat pengajuan */
  labelMark?: React.ReactNode;
  value: React.ReactNode;
  helper?: React.ReactNode;
  /** Tampilkan dalam kotak, untuk dokumen atau ringkasan */
  boxed?: boolean;
  /** Nilai untuk tombol salin. Tombol tidak tampil bila kosong */
  copyValue?: string | null;
  className?: string;
}

/** Pasangan label dan nilai untuk data baca-saja. */
export function InfoRow({
  label,
  labelMark,
  value,
  helper,
  boxed = false,
  copyValue,
  className,
}: InfoRowProps) {
  return (
    <div
      className={cn(
        boxed
          ? "space-y-0.5 rounded-lg border border-border/50 bg-muted/20 px-4 py-2.5 print:bg-white"
          : "space-y-1",
        className
      )}
    >
      <p
        className={cn(
          "font-medium uppercase tracking-wide text-muted-foreground",
          boxed ? "text-2xs" : "text-xs"
        )}
      >
        {label}
        {labelMark}
      </p>
      <div className="text-sm font-medium">
        {value}
        {copyValue ? (
          <CopyButton value={copyValue} label={label} className="-my-1 ml-1 align-middle" />
        ) : null}
      </div>
      {helper ? <p className="text-xs text-muted-foreground">{helper}</p> : null}
    </div>
  );
}
