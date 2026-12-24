/**
 * Yang harus dikerjakan satu orang sekarang, dari semua kasus yang terbuka baginya. Beranda menampilkannya sebagai
 * daftar tugas, dan menu Kasus menghitungnya sebagai lencana, jadi keduanya selalu sama.
 */
import { formatDueIn } from "@/lib/himayah/clock";
import type { KasusTerlihat } from "@/lib/himayah/demo-store";
import { PELINDUNGAN_SEGERA } from "@/lib/himayah/juknis";
import { statusKasus, tahapAktif, tahapKasus, teksEskalasi, tenggatTerdekat, type Kasus } from "@/lib/himayah/kasus";
import type { Viewer } from "@/lib/himayah/roles";

export type TugasTingkat = "lewat" | "segera" | "biasa";

/** Tab halaman kasus. Tugas menyebut tab tempatnya dikerjakan, supaya tombolnya langsung membukanya. */
export type TabKasus = "ringkasan" | "pelindungan" | "rujukan" | "keputusan" | "pesan" | "kronologi";

export interface TugasSaya {
  id: string;
  kasusId: string;
  tingkat: TugasTingkat;
  judul: string;
  detail?: string;
  /** Batas waktu, untuk mengurutkan; tanpa batas ditaruh di bawah */
  dueAt?: string;
  aksi: { label: string; href: string; tab?: TabKasus };
}

const URUT: Record<TugasTingkat, number> = { lewat: 0, segera: 1, biasa: 2 };

export function pelindunganSelesai(kasus: Kasus): number {
  return PELINDUNGAN_SEGERA.filter((item) => kasus.pelindungan[item.id]?.at || kasus.pelindungan[item.id]?.tidakBerlaku).length;
}

function tugasPemegang(kasus: Kasus): TugasSaya[] {
  const tahap = tahapKasus(kasus);
  const href = `/kasus/${kasus.id}`;
  return tahap
    .filter((item) => item.state === "berjalan" && item.id !== "terima")
    .map((item): TugasSaya => {
      const eskalasi = teksEskalasi(item);
      const isi: Record<string, { judul: string; label: string; tab: TabKasus }> = {
        lindungi: { judul: `Pelindungan segera ${kasus.id}: ${pelindunganSelesai(kasus)} dari ${PELINDUNGAN_SEGERA.length} selesai`, label: "Lengkapi", tab: "pelindungan" },
        nilai: { judul: `Pastikan jalur ${kasus.id}`, label: "Nilai", tab: "keputusan" },
        tangani: { judul: `${item.langkah} ${kasus.id} belum dicatat`, label: "Buka", tab: "keputusan" },
        pulihkan: { judul: `${kasus.id} siap diperiksa untuk ditutup`, label: "Buka", tab: "keputusan" },
      };
      const teks = isi[item.id]!;
      return {
        id: `${kasus.id}-${item.id}`,
        kasusId: kasus.id,
        tingkat: item.overdue ? "lewat" : item.dueSoon ? "segera" : "biasa",
        judul: teks.judul,
        detail: [item.dueAt ? formatDueIn(item.dueAt) : null, eskalasi].filter(Boolean).join(" · ") || undefined,
        dueAt: item.dueAt,
        aksi: { label: teks.label, href, tab: teks.tab },
      };
    });
}

export function tugasSaya(daftar: KasusTerlihat[], viewer: Viewer, belumMenyatakan: (kasusId: string) => boolean): TugasSaya[] {
  const hasil: TugasSaya[] = [];
  for (const { kasus, akses } of daftar) {
    const status = statusKasus(kasus);
    if (status === "selesai" || status === "digabung") continue;
    const href = `/kasus/${kasus.id}`;
    const ditunjuk = akses.peran === "penanggung-jawab" || akses.peran === "pendamping" || akses.peran === "tim";

    if (ditunjuk && belumMenyatakan(kasus.id)) {
      const dekat = tenggatTerdekat(tahapKasus(kasus));
      hasil.push({
        id: `${kasus.id}-baru`,
        kasusId: kasus.id,
        tingkat: dekat?.overdue ? "lewat" : "segera",
        judul: `Kasus ${kasus.id} ditugaskan kepada Anda`,
        detail: "Nyatakan dulu bahwa Anda tidak punya hubungan dengan terlapor atau pesantrennya",
        dueAt: dekat?.dueAt,
        aksi: { label: "Buka", href },
      });
      continue;
    }

    if (akses.peran === "penerima") {
      const tahap = tahapKasus(kasus);
      const terima = tahap.find((item) => item.id === "terima");
      const lindungi = tahap.find((item) => item.id === "lindungi");
      hasil.push({
        id: `${kasus.id}-terima`,
        kasusId: kasus.id,
        tingkat: terima?.overdue ? "lewat" : "segera",
        judul: `Laporan ${kasus.id} belum punya penanggung jawab`,
        detail: lindungi?.dueAt ? `Korban harus aman: ${formatDueIn(lindungi.dueAt)}` : undefined,
        dueAt: lindungi?.dueAt,
        aksi: { label: "Tugaskan", href: "/laporan" },
      });
    } else if (akses.peran === "penanggung-jawab") {
      hasil.push(...tugasPemegang(kasus));
      if (kasus.jalur === "berat" && !kasus.pendamping) {
        hasil.push({ id: `${kasus.id}-pendamping`, kasusId: kasus.id, tingkat: "lewat", judul: `${kasus.id} belum punya pendamping korban`, aksi: { label: "Tunjuk", href } });
      }
    } else if (akses.peran === "pendamping") {
      for (const rujukan of kasus.rujukan) {
        if (rujukan.layanan !== "uptd" || rujukan.status !== "dikirim") continue;
        hasil.push({
          id: `${kasus.id}-${rujukan.id}`,
          kasusId: kasus.id,
          tingkat: "segera",
          judul: `Rujukan ${kasus.id} menunggu Anda terima`,
          detail: "Tulis nomor Simfoni PPA sesudah menerimanya",
          dueAt: rujukan.dikirimAt,
          aksi: { label: "Terima", href, tab: "rujukan" },
        });
      }
      const lindungi = tahapKasus(kasus).find((item) => item.id === "lindungi");
      if (lindungi?.state === "berjalan") {
        hasil.push({
          id: `${kasus.id}-lindungi`,
          kasusId: kasus.id,
          tingkat: lindungi.overdue ? "lewat" : lindungi.dueSoon ? "segera" : "biasa",
          judul: `Pelindungan segera ${kasus.id}: ${pelindunganSelesai(kasus)} dari ${PELINDUNGAN_SEGERA.length} selesai`,
          detail: lindungi.dueAt ? formatDueIn(lindungi.dueAt) : undefined,
          dueAt: lindungi.dueAt,
          aksi: { label: "Lengkapi", href, tab: "pelindungan" },
        });
      }
    } else if (akses.peran === "tim") {
      for (const anggota of kasus.tim.filter((item) => item.akunId === viewer.id)) {
        for (const tugas of anggota.tugas.filter((item) => !item.selesaiAt)) {
          hasil.push({ id: `${kasus.id}-${tugas.id}`, kasusId: kasus.id, tingkat: "biasa", judul: tugas.teks, detail: `Kasus ${kasus.id}`, aksi: { label: "Buka", href } });
        }
      }
    } else if (akses.peran === "koordinator-lembaga") {
      const undangan = kasus.tim.find((item) => item.lembagaId === viewer.lembagaId && !item.akunId);
      if (undangan) {
        hasil.push({
          id: `${kasus.id}-undangan`,
          kasusId: kasus.id,
          tingkat: "segera",
          judul: `Undangan kasus ${kasus.id}: tunjuk petugas`,
          detail: undangan.tugas[0]?.teks,
          dueAt: undangan.diundangAt,
          aksi: { label: "Tunjuk", href },
        });
      }
    } else if (akses.peran === "koordinator-kemenag") {
      const lewat = tahapKasus(kasus).find((item) => item.overdue);
      if (lewat) {
        hasil.push({
          id: `${kasus.id}-lewat`,
          kasusId: kasus.id,
          tingkat: "lewat",
          judul: `${lewat.langkah} ${kasus.id} ${formatDueIn(lewat.dueAt!)}`,
          detail: teksEskalasi(lewat) ?? undefined,
          dueAt: lewat.dueAt,
          aksi: { label: "Buka", href },
        });
      }
    }
  }
  return hasil.sort((a, b) => URUT[a.tingkat] - URUT[b.tingkat] || (a.dueAt ? Date.parse(a.dueAt) : Infinity) - (b.dueAt ? Date.parse(b.dueAt) : Infinity));
}

/** Tahap yang ditulis di daftar kasus. */
export function tahapDitulis(kasus: Kasus) {
  const tahap = tahapKasus(kasus);
  return tenggatTerdekat(tahap) ?? tahapAktif(tahap);
}
