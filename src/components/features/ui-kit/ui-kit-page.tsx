"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowLeftIcon, ArrowRightIcon, MenuIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { TepiKubah } from "@/components/layout/tepi-kubah";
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
        "flex items-center gap-3 rounded-2xl bg-card p-5 ring-2 ring-transparent transition-shadow ring-inset hover:ring-foreground/20",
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
      <aside className="hidden w-72 shrink-0 bg-card lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto p-4">
          <CatalogNav hash={hash} activeId={section.id} />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex items-center gap-1 border-b border-border bg-card px-2 py-2 lg:hidden">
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
            <div className="bg-kubah text-kubah-teks">
              <div className="relative mx-auto max-w-5xl px-4 pt-8 pb-9 sm:px-6 lg:pt-12">
                <p className="text-sm text-kubah-lembut">{section.group}</p>
                <h1 className="judul mt-2 text-4xl sm:text-5xl">{section.title}</h1>
                <p className="mt-3 max-w-xl text-base text-pretty text-kubah-lembut">{section.description}</p>
                <Icon size={112} className="pointer-events-none absolute right-6 bottom-4 hidden text-kubah-lembut/40 sm:block" />
              </div>
            </div>
            <TepiKubah />

            <div className="relative mx-auto mt-6 max-w-5xl px-4 sm:px-6">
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
