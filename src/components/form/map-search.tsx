"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Command } from "cmdk";
import { LoaderIcon, MapPinIcon, SearchIcon } from "@/components/icons";
import { inputClass } from "@/components/ui/input";
import {
  parseCoordinatePlace,
  searchPlaces,
  type Place,
} from "@/lib/map/place-search";
import { cn } from "@/lib/utils";

const MIN_QUERY_LENGTH = 3;
const SEARCH_DELAY_MS = 350;
const RESULT_CACHE_MS = 5 * 60_000;

interface MapSearchProps {
  onSelect: (place: Place) => void;
}

/** Kolom pencarian lokasi untuk `MapPicker`, dengan saran saat mengetik. */
export function MapSearch({ onSelect }: MapSearchProps) {
  const [query, setQuery] = useState("");
  const [searchText, setSearchText] = useState("");
  const [open, setOpen] = useState(false);
  const [highlightedId, setHighlightedId] = useState("");
  const typedText = query.trim();
  const coordinatePlace = parseCoordinatePlace(typedText);

  // Permintaan baru dikirim setelah berhenti mengetik supaya layanan tidak terbebani.
  useEffect(() => {
    const timer = setTimeout(() => setSearchText(typedText), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [typedText]);

  const {
    data: foundPlaces = [],
    isError,
    isFetching,
    isPlaceholderData,
  } = useQuery({
    queryKey: ["place-search", searchText],
    queryFn: ({ signal }) => searchPlaces(searchText, signal),
    enabled: open && !coordinatePlace && searchText.length >= MIN_QUERY_LENGTH,
    networkMode: "always",
    placeholderData: keepPreviousData,
    retry: false,
    throwOnError: false,
    staleTime: RESULT_CACHE_MS,
  });

  const places = coordinatePlace ? [coordinatePlace] : foundPlaces;
  // cmdk tidak memindahkan sorotan saat seluruh daftar berganti, jadi Enter bisa tidak memilih apa pun.
  const activeId = places.some((place) => place.id === highlightedId)
    ? highlightedId
    : (places[0]?.id ?? "");
  // Hasil pencarian sebelumnya tetap tampil, tetapi tidak bisa dipilih sampai yang baru tiba.
  const resultsAreStale = !coordinatePlace && (isPlaceholderData || typedText !== searchText);
  const showResults = open && typedText.length >= MIN_QUERY_LENGTH;
  const searching =
    showResults && !coordinatePlace && (isFetching || typedText !== searchText);
  const message =
    places.length > 0
      ? null
      : isError
        ? "Pencarian gagal. Klik peta untuk memilih titik."
        : searching
          ? "Mencari…"
          : "Lokasi tidak ditemukan. Coba nama daerah, atau klik peta untuk memilih titik.";

  return (
    <Command
      label="Cari lokasi"
      shouldFilter={false}
      value={activeId}
      onValueChange={setHighlightedId}
      className="min-w-0 flex-1"
    >
      <div className="relative">
        <SearchIcon
          size={16}
          className="pointer-events-none absolute left-3 top-2.5 text-muted-foreground"
        />
        <Command.Input
          value={query}
          onValueChange={(value) => {
            setQuery(value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          placeholder="Cari lokasi…"
          data-suggestions-open={showResults || undefined}
          className={cn(inputClass, "pl-9 pr-9")}
        />
        {searching ? (
          <LoaderIcon
            size={16}
            className="pointer-events-none absolute right-3 top-2.5 animate-spin text-muted-foreground"
          />
        ) : null}
      </div>

      {showResults ? (
        <Command.List
          // Input tetap fokus saat hasil diklik, jadi daftar tidak tertutup lebih dulu.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md backdrop-blur-xl"
        >
          {message ? (
            <p className="px-2 py-3 text-center text-sm text-muted-foreground">
              {message}
            </p>
          ) : null}
          {places.map((place) => (
            <Command.Item
              key={place.id}
              value={place.id}
              onSelect={() => {
                if (resultsAreStale) return;
                setQuery(place.name);
                setOpen(false);
                onSelect(place);
              }}
              className={cn(
                "flex cursor-default select-none items-start gap-2 rounded-sm px-2 py-1.5 text-sm outline-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground",
                resultsAreStale && "opacity-50"
              )}
            >
              <MapPinIcon size={16} className="mt-0.5 shrink-0 text-muted-foreground" />
              <span className="min-w-0">
                <span className="block truncate">{place.name}</span>
                {place.detail ? (
                  <span className="block truncate text-xs text-muted-foreground">
                    {place.detail}
                  </span>
                ) : null}
              </span>
            </Command.Item>
          ))}
        </Command.List>
      ) : null}
    </Command>
  );
}
