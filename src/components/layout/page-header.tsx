"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  AppBreadcrumbs,
  type AppBreadcrumbItem,
} from "@/components/layout/app-breadcrumbs";

export type { AppBreadcrumbItem };

const PageHeaderActionsContext = createContext<ReactNode>(null);

/** Isi sisi kanan judul halaman, misalnya filter wilayah dari kerangka dashboard. */
export function PageHeaderActions({
  actions,
  children,
}: {
  actions: ReactNode;
  children: ReactNode;
}) {
  return (
    <PageHeaderActionsContext.Provider value={actions}>
      {children}
    </PageHeaderActionsContext.Provider>
  );
}

interface PageHeaderProps {
  /** Kosongkan bila nama halaman sudah tampil di isi halaman, mis. di hero lembaga */
  title?: string;
  breadcrumbs?: AppBreadcrumbItem[];
  /** Tombol di sisi kanan judul */
  actions?: ReactNode;
  /** Satu kalimat di bawah judul tentang guna halaman, mis. bedanya dengan halaman yang mirip */
  description?: ReactNode;
  /** Lencana di samping judul, mis. penanda fitur PRD */
  titleBadge?: ReactNode;
}

export function PageHeader({ title, breadcrumbs, actions, description, titleBadge }: PageHeaderProps) {
  const shellActions = useContext(PageHeaderActionsContext);
  const showBreadcrumbs =
    breadcrumbs?.some((item) => item.href) || (breadcrumbs?.length ?? 0) > 1;

  if (!title && !showBreadcrumbs && !actions && !shellActions) return null;

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex min-w-0 flex-1 animate-page-header flex-wrap items-end justify-between gap-3 motion-reduce:animate-none">
        <div className="min-w-0 space-y-1">
          {title ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
              {titleBadge}
            </div>
          ) : null}
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
          {showBreadcrumbs && breadcrumbs && breadcrumbs.length > 0 ? (
            <AppBreadcrumbs items={breadcrumbs} />
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {shellActions}
    </div>
  );
}
