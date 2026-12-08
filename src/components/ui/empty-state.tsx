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
  /** Bingkai putus-putus untuk area kosong yang berdiri sendiri */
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
          ? "rounded-2xl border border-dashed border-border bg-card p-8"
          : "py-8",
        className
      )}
    >
      {icon ? <IconBox icon={icon} tone="muted" size="xl" /> : null}
      {title || children ? (
        <div className="space-y-1">
          {title ? <p className="font-medium">{title}</p> : null}
          {children ? (
            <p className="max-w-md text-sm text-muted-foreground">{children}</p>
          ) : null}
        </div>
      ) : null}
      {action}
    </div>
  );
}
