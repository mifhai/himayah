"use client";

import { useState } from "react";
import { IndonesiaGeoMap } from "@/components/charts/indonesia-geo-map";
import { MapIcon } from "@/components/icons";
import { Card, CardContent, CardHeading } from "@/components/ui/card";
import { FILTER_ALL, FilterSelect, type FilterValue } from "@/components/ui/filter-select";
import { CAKUPAN_AKUN, PILOT_PESANTREN } from "@/lib/himayah/demo/wilayah";
import { METRIK_PETA, dataPeta, type MetrikPeta, type Wilayah } from "@/components/features/pantauan/model";

const PILIHAN_METRIK = (Object.keys(METRIK_PETA) as MetrikPeta[]).filter((key) => key !== "pilot").map((key) => ({ value: key, label: METRIK_PETA[key].label }));

/**
 * Peta untuk Kanwil dan Ditjen. Ditjen memilih angka yang dipetakan. Kanwil melihat sebaran pesantren
 * pilot nasional dengan provinsinya ditandai; angka kinerja provinsi lain tidak dibuka untuk Kanwil
 * (keputusan 14: dasbor sesuai wilayahnya).
 */
export function PetaWilayahCard({ wilayah }: { wilayah: Wilayah }) {
  const [metrik, setMetrik] = useState<FilterValue<MetrikPeta>>(FILTER_ALL);
  const nasional = wilayah.level === "nasional";
  const aktif: MetrikPeta = nasional && metrik !== FILTER_ALL ? metrik : "pilot";
  const data = dataPeta(nasional ? wilayah.rows : PILOT_PESANTREN, aktif);

  return (
    <Card>
      <CardHeading
        icon={MapIcon}
        title={nasional ? "Peta Nasional" : "Sebaran Pesantren Pilot"}
        description={
          nasional
            ? "Angka per provinsi pilot. Arahkan atau ketuk provinsi untuk melihat angkanya."
            : "Jumlah pesantren pilot per provinsi; angka kinerja hanya untuk provinsi Anda."
        }
        actions={
          nasional ? (
            <FilterSelect value={metrik} onChange={setMetrik} options={PILIHAN_METRIK} allLabel={METRIK_PETA.pilot.label} label="Angka di peta" className="w-full sm:w-72" />
          ) : null
        }
      />
      <CardContent>
        <IndonesiaGeoMap
          title={METRIK_PETA[aktif].label}
          data={data}
          unitLabel={METRIK_PETA[aktif].satuan}
          missingAsNoData={aktif !== "pilot"}
          highlightCode={nasional ? null : CAKUPAN_AKUN.kanwil.provinsiKode}
        />
      </CardContent>
    </Card>
  );
}
