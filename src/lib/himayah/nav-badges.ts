import { useMemo } from "react";
import type { NavBadgeKey } from "@/lib/constants/navigation";
import { useBelumMenyatakan, useKasusTerlihat } from "@/lib/himayah/demo-store";
import type { Viewer } from "@/lib/himayah/roles";
import { tugasSaya } from "@/lib/himayah/tugas";

/** Angka lencana menu samping: laporan yang belum ditugaskan, dan kasus yang menunggu tindakan orang ini. */
export function useNavBadges(viewer: Viewer): Partial<Record<NavBadgeKey, number>> {
  const daftar = useKasusTerlihat(viewer);
  const belumMenyatakan = useBelumMenyatakan(viewer.id);
  return useMemo(() => {
    const tugas = tugasSaya(daftar, viewer, belumMenyatakan).filter((item) => item.tingkat !== "biasa");
    const laporan = daftar.filter(({ akses }) => akses.peran === "penerima").length;
    const kasus = new Set(tugas.filter((item) => item.aksi.href !== "/laporan").map((item) => item.kasusId)).size;
    return { laporan, kasus };
  }, [daftar, viewer, belumMenyatakan]);
}
