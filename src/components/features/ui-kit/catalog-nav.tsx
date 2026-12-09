"use client";

import { useState } from "react";
import {
  CATALOG_GROUPS,
  demoId,
  searchCatalog,
} from "@/components/features/ui-kit/catalog";
import { AppLogo } from "@/components/layout/app-logo";
import { EmptyState } from "@/components/ui/empty-state";
import { HoverPrefetchLink } from "@/components/ui/hover-prefetch-link";
import { SearchInput } from "@/components/ui/search-input";
import { cn } from "@/lib/utils";

/** Logo HIMAYAH dengan nama katalog. */
export function CatalogBrand() {
  return (
    <div className="flex items-center gap-3">
      <HoverPrefetchLink href="/" aria-label="Beranda HIMAYAH" className="shrink-0">
        <AppLogo variant="sidebar" priority />
      </HoverPrefetchLink>
      <span aria-hidden className="h-7 w-px bg-border" />
      <span className="text-sm font-semibold text-muted-foreground">UI Kit</span>
    </div>
  );
}

/** Pencarian dan daftar isi katalog. Demo tampil untuk bagian yang dibuka dan hasil pencarian. */
export function CatalogNav({ hash, activeId }: { hash: string; activeId: string }) {
  const [query, setQuery] = useState("");
  const searching = query.trim() !== "";
  const sections = searchCatalog(query);
  const clearQuery = () => setQuery("");

  return (
    <div className="space-y-4">
      <CatalogBrand />

      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder="Cari komponen…"
        label="Cari komponen"
        className="min-w-0"
      />

      {sections.length === 0 ? (
        <EmptyState>Tidak ada komponen yang cocok.</EmptyState>
      ) : (
        <nav aria-label="Daftar isi katalog" className="space-y-4">
          {CATALOG_GROUPS.map((group) => {
            const groupSections = sections.filter((section) => section.group === group);
            if (groupSections.length === 0) return null;

            return (
              <div key={group} className="space-y-1">
                <p className="px-2.5 text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {group}
                </p>
                <ul className="space-y-0.5">
                  {groupSections.map((section) => {
                    const Icon = section.icon;
                    const isActive = section.id === activeId;
                    const showDemos = searching || isActive;

                    return (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          onClick={clearQuery}
                          aria-current={isActive ? "true" : undefined}
                          className={cn(
                            "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-foreground transition-colors hover:bg-primary-50",
                            isActive && "sidebar-nav-active font-medium"
                          )}
                        >
                          <Icon
                            size={20}
                            variant={isActive ? "duotone" : "twotone"}
                            className="text-primary-600"
                          />
                          {section.title}
                        </a>
                        {showDemos && section.demos.length > 0 ? (
                          <ul className="ml-5 mt-0.5 space-y-0.5 border-l border-border pl-2">
                            {section.demos.map((demo) => {
                              const id = demoId(demo.name);

                              return (
                                <li key={id}>
                                  <a
                                    href={`#${id}`}
                                    onClick={clearQuery}
                                    aria-current={id === hash ? "true" : undefined}
                                    className={cn(
                                      "block rounded-md px-2 py-1 text-xs transition-colors",
                                      id === hash
                                        ? "font-semibold text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                    )}
                                  >
                                    {demo.name}
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      )}
    </div>
  );
}
