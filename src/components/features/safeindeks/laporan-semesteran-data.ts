/**
 * Hitungan laporan semesteran (IX-5, juknis Bab VIII C3, keputusan 7 PRD). Semua angka agregat dari register
 * kasus, tanpa identitas maupun nomor kasus.
 */
import { computeStages, respondedWithin24h, type CaseRecord } from "@/lib/himayah/cases";
import { demoNow, MS } from "@/lib/himayah/clock";
import { PERSONEL, SATGAS } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN, PESANTREN_CALENDAR } from "@/lib/himayah/demo/pesantren";
import { rtlLengkap, type RencanaTindakLanjut } from "@/lib/himayah/demo/rtl";
import {
  KANAL_PESANTREN,
  KEBIJAKAN,
  TATA_TERTIB,
  kodeEtikProgress,
  pelatihanProgress,
} from "@/lib/himayah/demo/safeguard";
import { overallScore, scoreByDimension, type SafeindeksAnswer } from "@/lib/himayah/demo/safeindeks";
import {
  KUALIFIKASI,
  LAYANAN_RUJUKAN,
  RANAH_PEMULIHAN,
  UNSUR_KEBIJAKAN,
  type PilarId,
  type SafeindeksDimensiId,
} from "@/lib/himayah/juknis";

export const SEMESTER_LAPORAN = {
  nama: "Ganjil 2026/2027",
  mulai: "2026-07-01T00:00:00+07:00",
  berakhir: "2026-12-31T23:59:59+07:00",
  jatuhTempo: "2027-01-15T23:59:59+07:00",
} as const;

/**
 * Kasus yang dihitung di laporan pesantren: diterima sejak awal semester sampai hari ini. Kasus yang
 * disembunyikan dari pimpinan atau Ketua Satgas (karena salah satunya terlapor) tidak ikut: laporan ini
 * disetujui pimpinan dan dibaca Ketua Satgas, dan selisih angka bisa membocorkan adanya kasus itu. Kasus
 * tersebut ditangani bersama Kankemenag dan direkap Kankemenag sendiri.
 */
export function kasusSemester(cases: CaseRecord[], now: Date = demoNow()): CaseRecord[] {
  const mulai = Date.parse(SEMESTER_LAPORAN.mulai);
  return cases.filter((record) => {
    const diterima = Date.parse(record.receivedAt);
    if (diterima < mulai || diterima > now.getTime()) return false;
    return !record.disembunyikanDariPimpinan && record.terlapor.kedudukan !== "ketua_satgas";
  });
}

export function rekapKualifikasi(cases: CaseRecord[]) {
  const rows = KUALIFIKASI.map((item) => ({
    id: item.id as string,
    label: item.title,
    jumlah: cases.filter((record) => record.kualifikasi === item.id).length,
  }));
  rows.push({
    id: "belum",
    label: "Belum dikualifikasi (asesmen berjalan)",
    jumlah: cases.filter((record) => !record.kualifikasi).length,
  });
  return rows;
}

/**
 * Ketepatan tenggat langkah Tabel 5.2: langkah yang selesai dibanding batasnya, dan langkah terbuka yang sudah
 * lewat batas. Penerimaan (dicatat saat itu juga) dan pemulihan (berkelanjutan) tidak dihitung.
 */
export function rekapTenggat(cases: CaseRecord[], now: Date = demoNow()) {
  let tepat = 0;
  let terlambat = 0;
  let terbukaLewat = 0;
  for (const record of cases) {
    for (const stage of computeStages(record, PESANTREN_CALENDAR, now)) {
      const kind = stage.def.rule.kind;
      if (kind === "segera" || kind === "berkelanjutan") continue;
      if (stage.state === "selesai" && stage.dueAt && stage.doneAt) {
        if (Date.parse(stage.doneAt) <= Date.parse(stage.dueAt)) tepat += 1;
        else terlambat += 1;
      } else if (stage.overdue) {
        terbukaLewat += 1;
      }
    }
  }
  const selesai = tepat + terlambat;
  return { tepat, terlambat, selesai, terbukaLewat, persen: selesai ? (tepat / selesai) * 100 : 0 };
}

/** Laporan ditindaklanjuti dalam 1 × 24 jam (Tabel 8.1, Responsivitas; metrik utama PRD). */
export function rekap24Jam(cases: CaseRecord[], now: Date = demoNow()) {
  let tepat = 0;
  let terlambat = 0;
  let menunggu = 0;
  for (const record of cases) {
    const result = respondedWithin24h(record);
    if (result === true) tepat += 1;
    else if (result === false) terlambat += 1;
    else if (now.getTime() - Date.parse(record.receivedAt) > 24 * MS.HOUR) terlambat += 1;
    else menunggu += 1;
  }
  const dinilai = tepat + terlambat;
  return { tepat, terlambat, menunggu, dinilai, persen: dinilai ? (tepat / dinilai) * 100 : 0 };
}

/** Rata-rata hari dari laporan diterima sampai kasus ditutup (Tabel 8.1, Responsivitas). */
export function rekapPenyelesaian(cases: CaseRecord[]) {
  const selesai = cases.filter((record) => record.status === "selesai" && record.closedAt);
  const hari = selesai.map((record) => (Date.parse(record.closedAt!) - Date.parse(record.receivedAt)) / MS.DAY);
  return {
    selesai: selesai.length,
    berjalan: cases.length - selesai.length,
    rataHari: hari.length ? Math.round(hari.reduce((sum, value) => sum + value, 0) / hari.length) : null,
  };
}

export function rekapRujukan(cases: CaseRecord[]) {
  const semua = cases.flatMap((record) => record.rujukan);
  const pidana = cases.filter((record) => record.kualifikasi === "pidana");
  return {
    total: semua.length,
    kasus: cases.filter((record) => record.rujukan.length > 0).length,
    perLayanan: LAYANAN_RUJUKAN.map((layanan) => ({
      id: layanan.id,
      label: layanan.title,
      jumlah: semua.filter((item) => item.layanan === layanan.id).length,
    })).filter((item) => item.jumlah > 0),
    pidana: pidana.length,
    pidanaKePolisi: pidana.filter((record) => record.rujukan.some((item) => item.layanan === "polisi")).length,
  };
}

/** Korban yang memperoleh layanan pemulihan (Tabel 7.1, Tabel 8.1). Satu kasus dihitung satu korban. */
export function rekapPemulihan(cases: CaseRecord[]) {
  const aktif = (record: CaseRecord) => record.pemulihan.filter((item) => item.status !== "tidak_diperlukan");
  return {
    kasus: cases.length,
    denganLayanan: cases.filter((record) => aktif(record).length > 0).length,
    perRanah: RANAH_PEMULIHAN.map((ranah) => ({
      id: ranah.id,
      label: ranah.title,
      jumlah: cases.filter((record) => aktif(record).some((item) => item.ranah === ranah.id)).length,
    })).filter((item) => item.jumlah > 0),
  };
}

/** Angka dari register kasus. Ikut dikunci saat laporan disetujui pimpinan. */
export interface LaporanAngka {
  kasus: number;
  kualifikasi: ReturnType<typeof rekapKualifikasi>;
  tenggat: ReturnType<typeof rekapTenggat>;
  respons: ReturnType<typeof rekap24Jam>;
  penyelesaian: ReturnType<typeof rekapPenyelesaian>;
  rujukan: ReturnType<typeof rekapRujukan>;
  pemulihan: ReturnType<typeof rekapPemulihan>;
  /** Kasus yang belum memperoleh layanan pemulihan, dan berapa di antaranya laporan baru */
  tanpaPemulihan: number;
  tanpaPemulihanBaru: number;
}

export function hitungAngka(cases: CaseRecord[], now: Date = demoNow()): LaporanAngka {
  const tanpa = cases.filter((record) => !record.pemulihan.some((item) => item.status !== "tidak_diperlukan"));
  return {
    kasus: cases.length,
    kualifikasi: rekapKualifikasi(cases),
    tenggat: rekapTenggat(cases, now),
    respons: rekap24Jam(cases, now),
    penyelesaian: rekapPenyelesaian(cases),
    rujukan: rekapRujukan(cases),
    pemulihan: rekapPemulihan(cases),
    tanpaPemulihan: tanpa.length,
    tanpaPemulihanBaru: tanpa.filter((record) => record.status === "baru").length,
  };
}

/** Ringkasan SAFEINDEKS, RTL, dan empat pilar. Ikut dikunci saat laporan disetujui pimpinan. */
export interface LaporanRingkasan {
  skor: number;
  perDimensi: { dimensi: SafeindeksDimensiId; skor: number }[];
  otomatis: number;
  dikonfirmasi: number;
  jawaban: number;
  penilaianTerkirim: boolean;
  rtl: { total: number; lengkap: number; selesai: number; berjalan: number; belum: number };
  rtlPascakasus: number;
  rtlSurvei: number;
  buktiPilar: Record<PilarId, string>;
}

export function hitungRingkasan(
  answers: SafeindeksAnswer[],
  rtl: RencanaTindakLanjut[],
  penilaianTerkirim: boolean
): LaporanRingkasan {
  const kodeEtik = kodeEtikProgress();
  const pelatihan = pelatihanProgress();
  const pasalTerbuka = TATA_TERTIB.pasal.filter((item) => item.status !== "disahkan").length;
  const personelBaru = PERSONEL.filter((person) => person.rekrutmen.status === "berjalan").length;
  const kanalAktif = KANAL_PESANTREN.internal.filter((item) => item.aktif).length;
  const pengasuh = DEMO_PESANTREN.pengasuhAsrama.putra + DEMO_PESANTREN.pengasuhAsrama.putri;
  const lengkap = rtl.filter(rtlLengkap).length;
  return {
    skor: overallScore(answers),
    perDimensi: scoreByDimension(answers).map((item) => ({ dimensi: item.dimensi, skor: item.skor })),
    otomatis: answers.filter((answer) => answer.sumber === "otomatis").length,
    dikonfirmasi: answers.filter((answer) => answer.dikonfirmasi).length,
    jawaban: answers.length,
    penilaianTerkirim,
    rtl: {
      total: rtl.length,
      lengkap,
      selesai: rtl.filter((item) => item.status === "selesai").length,
      berjalan: rtl.filter((item) => item.status === "berjalan").length,
      belum: rtl.filter((item) => item.status === "belum").length,
    },
    rtlPascakasus: rtl.filter((item) => item.sumber.jenis === "pascakasus").length,
    rtlSurvei: rtl.filter((item) => item.sumber.jenis === "survei").length,
    buktiPilar: {
      kebijakan: `Kebijakan ${KEBIJAKAN.versi.toLowerCase()}: ${KEBIJAKAN.unsurTerisi.length} dari ${UNSUR_KEBIJAKAN.length} unsur, ${
        KEBIJAKAN.status === "ditetapkan" ? `SK ${KEBIJAKAN.skNomor}` : "belum ber-SK"
      }; kode etik ${kodeEtik.signed} dari ${kodeEtik.total} personel; ${pasalTerbuka} pasal tata tertib belum disahkan.`,
      sdm: `${pelatihan.trained} dari ${pelatihan.total} personel terlatih dalam 12 bulan; ${pengasuh} pengasuh asrama untuk ${DEMO_PESANTREN.santri.mukim} santri mukim; ${personelBaru} personel baru menjalani rekrutmen aman.`,
      prosedur: `SK Satgas ${SATGAS.skNomor}; ${kanalAktif} kanal internal aktif; papan informasi di ${KANAL_PESANTREN.papanDipasang.length} lokasi; direktori rujukan diverifikasi.`,
      akuntabilitas: `Register kasus rahasia berjalan; penilaian mandiri 2026 ${
        penilaianTerkirim ? "terkirim" : "masih draf"
      }; ${lengkap} dari ${rtl.length} RTL lengkap; laporan semesteran ini yang pertama.`,
    },
  };
}

/** Isi laporan yang dikunci saat disetujui pimpinan. */
export interface LaporanIsi {
  angka: LaporanAngka;
  ringkasan: LaporanRingkasan;
}
