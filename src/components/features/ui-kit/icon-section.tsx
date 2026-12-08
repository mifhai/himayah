"use client";

import { useState } from "react";
import * as actions from "@/components/icons/actions";
import * as business from "@/components/icons/business";
import type { IconComponent, IconVariant } from "@/components/icons/create-icon";
import * as data from "@/components/icons/data";
import * as facilities from "@/components/icons/facilities";
import * as files from "@/components/icons/files";
import * as finance from "@/components/icons/finance";
import * as glyphs from "@/components/icons/glyphs";
import * as islamic from "@/components/icons/islamic";
import * as people from "@/components/icons/people";
import * as places from "@/components/icons/places";
import * as social from "@/components/icons/social";
import * as status from "@/components/icons/status";
import { ICON_KEYWORDS, type IconName } from "@/components/features/ui-kit/icon-keywords";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/search-input";

const GROUPS: { title: string; icons: Record<string, IconComponent> }[] = [
  { title: "Bangunan dan lokasi", icons: places },
  { title: "Islami", icons: islamic },
  { title: "Orang", icons: people },
  { title: "Dokumen dan media", icons: files },
  { title: "Data dan waktu", icons: data },
  { title: "Keuangan", icons: finance },
  { title: "Status", icons: status },
  { title: "Aksi", icons: actions },
  { title: "Sarana", icons: facilities },
  { title: "Unit usaha", icons: business },
  { title: "Sosial media", icons: social },
  { title: "Garis", icons: glyphs },
];

const VARIANTS: IconVariant[] = ["twotone", "stroke", "duotone", "bulk"];
const SIZES = [16, 20, 24, 32, 48];

/** Cocok di mana saja pada nama, dan dari awal kata pada kata kunci. */
function matchesIcon(name: string, keyword: string) {
  return (
    name.toLowerCase().includes(keyword) ||
    ` ${ICON_KEYWORDS[name as IconName] ?? ""}`.includes(` ${keyword}`)
  );
}

/** Seluruh ikon, dengan pilihan gaya dan ukuran. */
export function IconSection() {
  const [variant, setVariant] = useState<IconVariant>("twotone");
  const [size, setSize] = useState(32);
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();

  const groups = GROUPS.map((group) => ({
    title: group.title,
    icons: Object.entries(group.icons).filter(([name]) =>
      matchesIcon(name, keyword)
    ),
  })).filter((group) => group.icons.length > 0);

  return (
    <div className="space-y-4 rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Cari ikon…"
          label="Cari ikon"
          className="min-w-[180px]"
        />
        <div className="flex flex-wrap gap-1">
          {VARIANTS.map((item) => (
            <Button
              key={item}
              size="sm"
              variant={item === variant ? "default" : "outline"}
              onClick={() => setVariant(item)}
            >
              {item}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {SIZES.map((item) => (
            <Button
              key={item}
              size="sm"
              variant={item === size ? "default" : "outline"}
              onClick={() => setSize(item)}
            >
              {item}
            </Button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyState>Tidak ada ikon yang cocok.</EmptyState>
      ) : (
        groups.map((group) => (
          <section key={group.title} className="space-y-2">
            <h2 className="text-xs font-semibold text-muted-foreground">
              {group.title}
            </h2>
            <ul className="grid grid-cols-3 gap-1 sm:grid-cols-5 lg:grid-cols-8">
              {group.icons.map(([name, Icon]) => (
                <li
                  key={name}
                  className="flex min-w-0 flex-col items-center gap-2 rounded-lg px-1 py-3 text-primary-600 transition-colors hover:bg-muted"
                >
                  <Icon size={size} variant={variant} />
                  <span className="max-w-full truncate text-2xs text-muted-foreground">
                    {name.replace(/Icon$/, "")}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
