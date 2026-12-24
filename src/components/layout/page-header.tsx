import type { ReactNode } from "react";
import { AppBreadcrumbs, type AppBreadcrumbItem } from "@/components/layout/app-breadcrumbs";

export type { AppBreadcrumbItem };

interface PageHeaderProps {
  title: string;
  breadcrumbs?: AppBreadcrumbItem[];
  /** Tombol di sisi kanan judul */
  actions?: ReactNode;
  /** Satu kalimat di bawah judul tentang guna halaman, mis. bedanya dengan halaman yang mirip */
  description?: ReactNode;
  /** Lencana di samping judul, mis. penanda fitur PRD */
  titleBadge?: ReactNode;
}

/** Judul halaman dasbor dengan huruf judul HIMAYAH, keterangan, dan tombolnya. */
export function PageHeader({ title, breadcrumbs, actions, description, titleBadge }: PageHeaderProps) {
  const showBreadcrumbs = breadcrumbs?.some((item) => item.href) || (breadcrumbs?.length ?? 0) > 1;

  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div className="min-w-0 max-w-3xl">
        {showBreadcrumbs && breadcrumbs ? <AppBreadcrumbs items={breadcrumbs} className="mb-3" /> : null}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="judul text-[2.25rem] sm:text-5xl">{title}</h1>
          {titleBadge}
        </div>
        {description ? <p className="mt-3 text-base text-pretty text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
