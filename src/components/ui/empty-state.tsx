import type { IconComponent } from "@/components/icons";
import { IconBox } from "@/components/ui/icon-box";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: IconComponent;
  title?: React.ReactNode;
  /** Keterangan pendek. Bila hanya ini yang diisi, tampil sebagai teks tunggal. */
  children?: React.ReactNode;
  /** Tombol atau tautan lanjutan */
  action?: React.ReactNode;
  /** Lembar sendiri, untuk area kosong yang tidak berada di dalam kartu */
  framed?: boolean;
  className?: string;
}

/** Keadaan kosong atau tidak ditemukan: daftar kosong, filter tanpa hasil, akses dibatasi. */
export function EmptyState({
  icon,
  title,
  children,
  action,
  framed = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 text-center",
        framed
          ? "rounded-2xl bg-card p-8 sm:p-12"
          : "py-8",
        className
      )}
    >
      {icon ? <IconBox icon={icon} tone="muted" size="xl" /> : null}
      {title || children ? (
        <div className="space-y-2">
          {title ? <p className="judul text-xl tracking-[-0.025em]">{title}</p> : null}
          {children ? (
            <p className="mx-auto max-w-md text-sm text-pretty text-muted-foreground">{children}</p>
          ) : null}
        </div>
      ) : null}
      {action}
    </div>
  );
}
