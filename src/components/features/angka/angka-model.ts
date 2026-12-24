/** Hitungan halaman Angka dari laporan lama dan kasus yang masih dibuka. Tanpa komponen. */
import { MS, demoNow } from "@/lib/himayah/clock";
import { ARSIP_ANGKA } from "@/lib/himayah/demo/angka";
import { pesantrenById } from "@/lib/himayah/demo/pesantren";
import { BENTUK_KEKERASAN, type BentukKekerasanId } from "@/lib/himayah/juknis";
import { statusKasus, wajibRujuk, type Kasus } from "@/lib/himayah/kasus";
import { wibDate } from "@/components/features/kasus/kasus-logic";
import type { ChartDataPoint } from "@/types/chart";

/** Kelompok dengan laporan kurang dari ini digabung, supaya angkanya tidak menunjuk satu pesantren (PRD bagian 5, fitur 11). */
export const BATAS_SAMAR = 5;

/** Nama pendek untuk sumbu grafik. */
const BENTUK_PENDEK: Record<BentukKekerasanId, string> = {
  fisik: "Fisik",
  psikis: "Psikis",
  perundungan: "Perundungan",
  seksual: "Seksual",
  penelantaran: "Penelantaran",
  eksploitasi: "Eksploitasi",
  diskriminasi: "Diskriminasi",
  kebijakan: "Berbasis kebijakan",
  pembalasan: "Pembalasan",
};

/** `true`/`false` bila sudah bisa dinilai, `null` bila batas waktunya belum lewat atau aturannya tidak berlaku. */
type Tepat = boolean | null;

interface Catatan {
  bulan: string;
  provinsi: string;
  bentuk: BentukKekerasanId[];
  selesai: boolean;
  aman: Tepat;
  rujuk: Tepat;
  hariSama: Tepat;
}

const JAM_AMAN = 24;
const JAM_RUJUK = 72;

/** Tepat waktu bila selesai sebelum batasnya; yang belum selesai baru dihitung terlambat sesudah batasnya lewat. */
function dalamBatas(mulai: string, selesai: string | undefined, jam: number, now: Date): Tepat {
  const batas = Date.parse(mulai) + jam * MS.HOUR;
  if (selesai) return Date.parse(selesai) <= batas;
  return now.getTime() > batas ? false : null;
}

/** Saat kasus sudah dirujuk ke UPTD PPA dan polisi, dua-duanya. */
function dirujukAt(kasus: Kasus): string | undefined {
  const pertama = (waktu: (string | undefined)[]) => waktu.filter((item): item is string => !!item).sort()[0];
  const uptd = pertama(kasus.rujukan.filter((item) => item.layanan === "uptd").map((item) => item.dikirimAt));
  const polisi = pertama([...kasus.rujukan.filter((item) => item.layanan === "polisi").map((item) => item.dikirimAt), kasus.pelindungan.aph?.at]);
  return uptd && polisi ? [uptd, polisi].sort()[1] : undefined;
}

function dariKasus(kasus: Kasus, now: Date): Catatan {
  const hari = wibDate(kasus.diterimaAt);
  return {
    bulan: hari.slice(0, 7),
    provinsi: (kasus.pesantrenId && pesantrenById(kasus.pesantrenId)?.provinsi) || "Belum dicocokkan",
    bentuk: kasus.bentuk,
    selesai: statusKasus(kasus) === "selesai",
    aman: dalamBatas(kasus.diterimaAt, kasus.lindungiSelesaiAt, JAM_AMAN, now),
    rujuk: wajibRujuk(kasus) ? dalamBatas(kasus.diterimaAt, dirujukAt(kasus), JAM_RUJUK, now) : null,
    hariSama: kasus.ditugaskanAt ? wibDate(kasus.ditugaskanAt) === hari : wibDate(now.toISOString()) > hari ? false : null,
  };
}

export interface Ketepatan {
  id: "aman" | "rujuk" | "hariSama";
  label: string;
  target: number;
  tepat: number;
  dinilai: number;
  /** Persen tepat waktu, atau `null` bila belum ada yang bisa dinilai */
  persen: number | null;
}

/** Tiga ukuran keberhasilan (PRD bagian 10). */
const UKURAN: Pick<Ketepatan, "id" | "label" | "target">[] = [
  { id: "aman", label: "Korban aman dalam 1\u00a0×\u00a024\u00a0jam", target: 95 },
  { id: "rujuk", label: "Dugaan pidana dirujuk ke UPTD PPA dan polisi dalam 3\u00a0×\u00a024\u00a0jam", target: 100 },
  { id: "hariSama", label: "Punya penanggung jawab pada hari yang sama", target: 100 },
];

function hitungTepat(daftar: Catatan[], id: Ketepatan["id"]): Pick<Ketepatan, "tepat" | "dinilai" | "persen"> {
  const dinilai = daftar.filter((item) => item[id] !== null);
  const tepat = dinilai.filter((item) => item[id]).length;
  return { tepat, dinilai: dinilai.length, persen: dinilai.length ? (tepat / dinilai.length) * 100 : null };
}

export interface BarisProvinsi {
  id: string;
  nama: string;
  laporan: number;
  aman: number | null;
}

const BULAN = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
const NAMA_BULAN: Record<string, string> = { "07": "Jul", "08": "Agu", "09": "Sep", "10": "Okt", "11": "Nov", "12": "Des 1–9" };

export function hitungAngka(kasus: Kasus[], now: Date = demoNow()) {
  const semua: Catatan[] = [
    ...ARSIP_ANGKA.map((item): Catatan => ({
      bulan: item.bulan,
      provinsi: item.provinsi,
      bentuk: item.bentuk,
      selesai: item.selesai,
      aman: item.amanJam <= JAM_AMAN,
      rujuk: item.rujukJam === undefined ? null : item.rujukJam <= JAM_RUJUK,
      hariSama: item.hariSama,
    })),
    ...kasus.filter((item) => statusKasus(item) !== "digabung").map((item) => dariKasus(item, now)),
  ];
  const selesai = semua.filter((item) => item.selesai).length;

  const perBulan: ChartDataPoint[] = BULAN.map((bulan) => ({
    name: NAMA_BULAN[bulan.slice(5)] ?? bulan,
    value: semua.filter((item) => item.bulan === bulan).length,
    partial: bulan === wibDate(now.toISOString()).slice(0, 7),
  }));

  const bentuk = BENTUK_KEKERASAN.map(({ id }) => ({ name: BENTUK_PENDEK[id], value: semua.filter((item) => item.bentuk.includes(id)).length })).sort((a, b) => b.value - a.value);
  const bentukLain = bentuk.filter((item) => item.value < BATAS_SAMAR).reduce((sum, item) => sum + item.value, 0);
  const perBentuk: ChartDataPoint[] = [...bentuk.filter((item) => item.value >= BATAS_SAMAR), ...(bentukLain ? [{ name: "Bentuk lain", value: bentukLain }] : [])];

  const kelompok = new Map<string, Catatan[]>();
  for (const item of semua) kelompok.set(item.provinsi, [...(kelompok.get(item.provinsi) ?? []), item]);
  const besar: BarisProvinsi[] = [];
  const kecil: Catatan[][] = [];
  for (const [nama, daftar] of kelompok) {
    if (daftar.length < BATAS_SAMAR) kecil.push(daftar);
    else besar.push({ id: nama, nama, laporan: daftar.length, aman: hitungTepat(daftar, "aman").persen });
  }
  besar.sort((a, b) => b.laporan - a.laporan);
  if (kecil.length) {
    const gabungan = kecil.flat();
    besar.push({ id: "lain", nama: `${kecil.length} provinsi lain`, laporan: gabungan.length, aman: hitungTepat(gabungan, "aman").persen });
  }

  return {
    laporan: semua.length,
    selesai,
    berjalan: semua.length - selesai,
    ketepatan: UKURAN.map((item): Ketepatan => ({ ...item, ...hitungTepat(semua, item.id) })),
    perBulan,
    perBentuk,
    perProvinsi: besar,
  };
}
