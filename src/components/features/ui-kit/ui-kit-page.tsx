"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowLeftIcon, ArrowRightIcon, MenuIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { GridPanel } from "@/components/ui/grid-panel";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  CATALOG_SECTIONS,
  findSection,
  type CatalogSection,
  type CatalogSectionId,
} from "@/components/features/ui-kit/catalog";
import { CatalogBrand, CatalogNav } from "@/components/features/ui-kit/catalog-nav";
import { IconSection } from "@/components/features/ui-kit/icon-section";
import {
  ButtonSection,
  DataSection,
  FeedbackSection,
  FilterSection,
  FormSection,
  OverlaySection,
  SpecialSection,
  SurfaceSection,
  TokenSection,
} from "@/components/features/ui-kit/sections";
import { cn } from "@/lib/utils";

const SECTION_CONTENT: Record<CatalogSectionId, React.ComponentType> = {
  token: TokenSection,
  ikon: IconSection,
  tombol: ButtonSection,
  form: FormSection,
  filter: FilterSection,
  khusus: SpecialSection,
  kartu: SurfaceSection,
  data: DataSection,
  "umpan-balik": FeedbackSection,
  overlay: OverlaySection,
};

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readHash() {
  return window.location.hash.slice(1);
}

/** Kartu tautan ke bagian sebelum atau sesudahnya. */
function SectionLink({ section, next = false }: { section: CatalogSection; next?: boolean }) {
  const Arrow = next ? ArrowRightIcon : ArrowLeftIcon;

  return (
    <a
      href={`#${section.id}`}
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4 shadow-sm transition-colors hover:border-primary/40",
        next && "flex-row-reverse text-right sm:col-start-2"
      )}
    >
      <Arrow size={18} className="shrink-0 text-primary-600" />
      <span className="min-w-0">
        <span className="block text-xs text-muted-foreground">
          {next ? "Berikutnya" : "Sebelumnya"}
        </span>
        <span className="block truncate text-sm font-semibold text-foreground">
          {section.title}
        </span>
      </span>
    </a>
  );
}

/** Katalog komponen dasar, satu bagian per tampilan. Tidak ada di menu dan tidak butuh login. */
export function UiKitPage() {
  const hash = useSyncExternalStore(subscribeToHash, readHash, () => "");
  const [menuOpen, setMenuOpen] = useState(false);
  const section = findSection(hash);
  const Content = SECTION_CONTENT[section.id];
  const Icon = section.icon;
  const index = CATALOG_SECTIONS.indexOf(section);
  const previous = CATALOG_SECTIONS[index - 1];
  const next = CATALOG_SECTIONS[index + 1];

  useEffect(() => {
    if (hash) document.getElementById(hash)?.scrollIntoView();
  }, [hash]);

  return (
    <div className="min-h-screen bg-background lg:flex">
      <aside className="hidden w-72 shrink-0 border-r border-border/60 bg-sidebar lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto p-4">
          <CatalogNav hash={hash} activeId={section.id} />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex items-center gap-1 border-b border-border/60 bg-sidebar/90 px-2 py-1 backdrop-blur lg:hidden">
          <Sheet side="left" open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Buka daftar isi">
                <MenuIcon size={20} />
              </Button>
            </SheetTrigger>
            <SheetContent
              className="h-full w-72 overflow-y-auto p-4"
              onClick={(event) => {
                if ((event.target as Element).closest("a")) setMenuOpen(false);
              }}
            >
              <SheetTitle className="sr-only">Daftar isi katalog</SheetTitle>
              <CatalogNav hash={hash} activeId={section.id} />
            </SheetContent>
          </Sheet>
          <CatalogBrand />
        </header>

        <main>
          <section id={section.id} className="scroll-mt-16 lg:scroll-mt-0">
            <GridPanel compact className="pb-16">
              <div className="relative mx-auto max-w-5xl px-4 pt-6 sm:px-6 lg:pt-8">
                <p className="text-xs font-semibold text-foreground/70">{section.group}</p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {section.title}
                </h1>
                <p className="mt-2 max-w-xl text-sm text-pretty text-foreground/75">
                  {section.description}
                </p>
                <Icon
                  size={112}
                  variant="duotone"
                  className="pointer-events-none absolute -bottom-3 right-6 hidden text-foreground/15 sm:block"
                />
              </div>
            </GridPanel>

            <div className="relative mx-auto -mt-10 max-w-5xl px-4 sm:px-6">
              <Content />
            </div>
          </section>

          <nav
            aria-label="Bagian sebelum dan sesudah"
            className="mx-auto grid max-w-5xl gap-3 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:py-8"
          >
            {previous ? <SectionLink section={previous} /> : null}
            {next ? <SectionLink section={next} next /> : null}
          </nav>
        </main>
      </div>
    </div>
  );
}
