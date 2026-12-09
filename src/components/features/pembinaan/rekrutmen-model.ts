/**
 * Status sepuluh langkah rekrutmen aman (juknis Bab IV C) dihitung dari catatan calon, bukan dicentang
 * tangan, supaya langkah tidak bisa ditandai selesai tanpa buktinya.
 */
import { LANGKAH_REKRUTMEN } from "@/lib/himayah/juknis";
import {
  BERKAS_WAJIB,
  PENGINGAT_SKCK_HARI,
  type CalonPersonel,
  type LangkahRekrutmenId,
} from "@/lib/himayah/demo/pembinaan";
import { formatDateId } from "@/lib/formatters";
import { formatBulanTahun, formatHariTanggal, HARI_INI, selisihHari, tambahBulan, tambahHari } from "@/components/features/pembinaan/tanggal";

export type LangkahStatus = "selesai" | "berjalan" | "terjadwal" | "terpasang" | "terlewat" | "belum";

export const LANGKAH_STATUS_BADGE: Record<LangkahStatus, { label: string; tone: "success" | "info" | "danger" | "muted" }> = {
  selesai: { label: "Selesai", tone: "success" },
  berjalan: { label: "Berjalan", tone: "info" },
  terjadwal: { label: "Terjadwal", tone: "info" },
  terpasang: { label: "Pengingat terpasang", tone: "success" },
  terlewat: { label: "Terlewat", tone: "danger" },
  belum: { label: "Belum", tone: "muted" },
};

export interface LangkahView {
  id: LangkahRekrutmenId;
  no: number;
  title: string;
  detail?: string;
  status: LangkahStatus;
  /** Langkah dihitung terpenuhi, termasuk masa percobaan yang sedang berjalan dan pengingat yang terpasang */
  terpenuhi: boolean;
  keterangan: string;
}

/** Langkah yang wajib terpenuhi sebelum calon mulai bertugas (langkah 1–6). */
export const SYARAT_BERTUGAS: LangkahRekrutmenId[] = ["pengumuman", "berkas", "wawancara", "rujukan", "jeda", "pakta"];

export const MASA_PERCOBAAN_BULAN = 3;

export function sudahBertugas(calon: CalonPersonel): boolean {
  return !!calon.mulaiBertugas && calon.mulaiBertugas <= HARI_INI;
}

export function akhirPercobaan(calon: CalonPersonel): string | undefined {
  return calon.mulaiBertugas ? tambahBulan(calon.mulaiBertugas, MASA_PERCOBAAN_BULAN) : undefined;
}

export function berkasDiterima(calon: CalonPersonel): number {
  return BERKAS_WAJIB.filter((berkas) => calon.berkas[berkas.id].status === "diterima").length;
}

export function ringkasRujukan(calon: CalonPersonel) {
  const dihubungi = calon.rujukan.filter((item) => item.dihubungi && item.jawaban);
  const atasanTerakhir = dihubungi.some((item) => item.hubungan === "atasan-terakhir");
  return { dihubungi: dihubungi.length, atasanTerakhir, cukup: dihubungi.length >= 2 && atasanTerakhir };
}

export function jedaBelumDijelaskan(calon: CalonPersonel) {
  return calon.jeda.filter((item) => !item.penjelasan);
}

export function tanggalPengingatSkck(berlakuSampai: string): string {
  return tambahHari(berlakuSampai, -PENGINGAT_SKCK_HARI);
}

function view(
  id: LangkahRekrutmenId,
  status: LangkahStatus,
  terpenuhi: boolean,
  keterangan: string
): Omit<LangkahView, "no" | "title" | "detail"> & { id: LangkahRekrutmenId } {
  return { id, status, terpenuhi, keterangan };
}

function hitungLangkah(calon: CalonPersonel, id: LangkahRekrutmenId) {
  const bertugas = sudahBertugas(calon);
  switch (id) {
    case "pengumuman":
      return calon.pengumuman
        ? view(id, "selesai", true, `${calon.pengumuman.judul}, ${formatDateId(calon.pengumuman.tanggal)}`)
        : view(id, "belum", false, "Lowongan perlu menyatakan kebijakan tanpa toleransi dan pemeriksaan latar belakang");
    case "berkas": {
      const diterima = berkasDiterima(calon);
      if (diterima === BERKAS_WAJIB.length) return view(id, "selesai", true, `${diterima} dari ${BERKAS_WAJIB.length} berkas diterima`);
      if (diterima > 0) return view(id, "berjalan", false, `${diterima} dari ${BERKAS_WAJIB.length} berkas diterima`);
      return view(id, "belum", false, "Belum ada berkas");
    }
    case "wawancara": {
      const wawancara = calon.wawancara;
      if (wawancara?.jawaban) {
        const pendalaman = wawancara.jawaban.filter((item) => item.penilaian !== "memadai").length;
        return view(
          id,
          "selesai",
          true,
          `${formatDateId(wawancara.tanggal)}${pendalaman ? ` · ${pendalaman} jawaban perlu dipantau` : ""}`
        );
      }
      if (wawancara) {
        const hari = wawancara.tanggal === HARI_INI ? "Hari ini" : formatHariTanggal(wawancara.tanggal);
        return view(id, "terjadwal", false, `${hari}${wawancara.jam ? ` pukul ${wawancara.jam} WIB` : ""}`);
      }
      return view(id, "belum", false, "Pertanyaan situasional; jawaban dicatat dan dinilai");
    }
    case "rujukan": {
      const rujukan = ringkasRujukan(calon);
      if (rujukan.cukup) return view(id, "selesai", true, `${rujukan.dihubungi} pemberi rujukan dihubungi, termasuk atasan terakhir`);
      if (calon.rujukan.length > 0) {
        return view(
          id,
          "berjalan",
          false,
          `${rujukan.dihubungi} dari ${Math.max(2, calon.rujukan.length)} dihubungi${rujukan.atasanTerakhir ? "" : "; atasan terakhir belum"}`
        );
      }
      return view(id, "belum", false, "Paling sedikit dua, termasuk atasan terakhir");
    }
    case "jeda": {
      const belum = jedaBelumDijelaskan(calon);
      if (belum.length > 0) {
        const pertama = belum[0]!;
        return view(
          id,
          "belum",
          false,
          `${belum.length} jeda belum dijelaskan: ${formatBulanTahun(pertama.dari)} sampai ${formatBulanTahun(pertama.sampai)}`
        );
      }
      if (calon.jedaDitelusuri) {
        return view(id, "selesai", true, calon.jeda.length ? `${calon.jeda.length} jeda ditanyakan dan dijelaskan` : "Riwayat utuh, tanpa jeda");
      }
      return view(id, "belum", false, "Riwayat pekerjaan belum ditelusuri");
    }
    case "pakta":
      if (calon.pakta) {
        return view(id, "selesai", true, `${formatDateId(calon.pakta.tanggal)}, ${calon.pakta.cara === "digital" ? "digital" : "di atas kertas"}`);
      }
      if (bertugas) return view(id, "terlewat", false, `Bertugas sejak ${formatDateId(calon.mulaiBertugas)} tanpa pakta`);
      return view(id, "belum", false, "Wajib sebelum mulai bertugas, disertai penjelasan lisan");
    case "pelatihan":
      if (calon.pelatihan?.tanggal) return view(id, "selesai", true, `${calon.pelatihan.judul}, ${formatDateId(calon.pelatihan.tanggal)}`);
      if (calon.pelatihan?.terjadwal) {
        return view(id, "terjadwal", false, `${calon.pelatihan.judul}, ${formatDateId(calon.pelatihan.terjadwal)}`);
      }
      return view(id, "belum", false, "Orientasi dan pelatihan berkala");
    case "percobaan": {
      const akhir = akhirPercobaan(calon);
      if (!calon.mulaiBertugas || !akhir) return view(id, "belum", false, "Paling sedikit tiga bulan dengan supervisi");
      if (akhir <= HARI_INI) return view(id, "selesai", true, `Berakhir ${formatDateId(akhir)}`);
      if (bertugas) return view(id, "berjalan", true, `Sampai ${formatDateId(akhir)}, sisa ${selisihHari(HARI_INI, akhir)} hari`);
      return view(id, "terjadwal", false, `Mulai ${formatDateId(calon.mulaiBertugas)}`);
    }
    case "orientasi":
      if (calon.orientasi) {
        const telat = calon.mulaiBertugas ? selisihHari(calon.mulaiBertugas, calon.orientasi.tanggal) : 0;
        return view(
          id,
          "selesai",
          true,
          `${formatDateId(calon.orientasi.tanggal)}${telat > 0 ? `, ${telat} hari sesudah mulai bertugas` : ""}`
        );
      }
      if (bertugas && calon.mulaiBertugas! < HARI_INI) return view(id, "terlewat", false, "Tidak dilakukan pada hari pertama bertugas");
      if (bertugas) return view(id, "belum", false, "Hari ini, hari pertama bertugas");
      return view(id, "belum", false, "Pada hari pertama bertugas");
    case "pembaruan": {
      const skck = calon.berkas.skck.berlakuSampai;
      if (skck && calon.mulaiBertugas) {
        return view(id, "terpasang", true, `SKCK berlaku sampai ${formatDateId(skck)}; pengingat ${formatDateId(tanggalPengingatSkck(skck))}`);
      }
      if (skck) return view(id, "belum", false, `Pengingat dipasang saat mulai bertugas; SKCK berlaku sampai ${formatDateId(skck)}`);
      return view(id, "belum", false, "Menunggu SKCK dan masa berlakunya");
    }
  }
}

export function langkahCalon(calon: CalonPersonel): LangkahView[] {
  return LANGKAH_REKRUTMEN.map((langkah, index) => {
    const id = langkah.id as LangkahRekrutmenId;
    return { ...hitungLangkah(calon, id), no: index + 1, title: langkah.title, detail: langkah.detail };
  });
}

export function langkahTerpenuhi(calon: CalonPersonel): number {
  return langkahCalon(calon).filter((langkah) => langkah.terpenuhi).length;
}

/** Langkah 1–6 yang belum terpenuhi; calon belum boleh mulai bertugas selama daftar ini tidak kosong. */
export function kurangUntukBertugas(calon: CalonPersonel): LangkahView[] {
  return langkahCalon(calon).filter((langkah) => SYARAT_BERTUGAS.includes(langkah.id) && !langkah.terpenuhi);
}
