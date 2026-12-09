/**
 * Pemeriksaan komposisi Satgas PPK menurut juknis Bab V D1 (GD-4). Dipakai kartu komposisi dan form Ubah Susunan.
 *
 * Butir "tidak sedang diperiksa" dibaca dari data penanganan kasus (`dalamPemeriksaan`) dan hasilnya hanya ditulis
 * "Memenuhi syarat" atau "Ada anggota yang tidak memenuhi syarat", tanpa nama dan alasan. Di form, butir ini baru
 * diperiksa saat susunan disimpan: hasil yang berubah langsung setiap kali satu nama ditambahkan akan membocorkan
 * siapa yang sedang diperiksa.
 */
import type { CheckState } from "@/components/features/safeguard/safeguard-r1-ui";
import type { PersonelRecord } from "@/components/features/safeguard/safeguard-r1-store";
import { formatDateId } from "@/lib/formatters";
import { SATGAS_UNSUR_LABEL, type SatgasMember, type SatgasUnsur } from "@/lib/himayah/demo/people";
import { DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { KOMPOSISI_SATGAS } from "@/lib/himayah/juknis";

export const UNSUR_WAJIB: SatgasUnsur[] = ["pimpinan", "pendidik", "tendik", "santri"];

export interface KomposisiCheck {
  id: string;
  title: string;
  state: CheckState;
  label: string;
  detail: string;
}

export const PESAN_TIDAK_MEMENUHI = "Ada anggota yang tidak memenuhi syarat, hubungi Kankemenag";

/** Ada anggota (yang tercatat sebagai personel) yang sedang diperiksa atas dugaan kekerasan. Tanpa nama. */
export function adaAnggotaTidakMemenuhiSyarat(anggota: SatgasMember[], personel: PersonelRecord[]): boolean {
  return anggota.some((member) => member.personelId && personel.find((p) => p.id === member.personelId)?.dalamPemeriksaan);
}

export function cekKomposisi(
  anggota: SatgasMember[],
  personel: PersonelRecord[],
  options: {
    /** "draf": form Ubah Susunan, butir pemeriksaan latar ditunda sampai disimpan */
    mode: "berlaku" | "draf";
    berubahSejakSk: boolean;
    publikasi: { lokasi: number; sejak: string };
    tembusan: string;
  }
): KomposisiCheck[] {
  const total = anggota.length;
  const perempuan = anggota.filter((member) => member.jenisKelamin === "P").length;
  const lakiLaki = total - perempuan;
  const unsurAda = new Set(anggota.map((member) => member.unsur));
  const unsurKurang = UNSUR_WAJIB.filter((unsur) => !unsurAda.has(unsur));
  const kompeten = anggota.filter((member) => member.kompetensi);
  const terlatih = anggota.filter((member) => member.pelatihanPPK);
  const belumLatih = anggota.filter((member) => !member.pelatihanPPK);
  const tanggalLatih = terlatih[0]?.pelatihanPPK;

  const hitungUnsur = (Object.keys(SATGAS_UNSUR_LABEL) as SatgasUnsur[])
    .map((unsur) => ({ unsur, jumlah: anggota.filter((member) => member.unsur === unsur).length }))
    .filter((item) => item.jumlah > 0)
    .map((item) => `${SATGAS_UNSUR_LABEL[item.unsur]} ${item.jumlah}`)
    .join(" · ");

  const results: Record<string, Omit<KomposisiCheck, "id" | "title">> = {
    unsur:
      unsurKurang.length === 0
        ? { state: "ok", label: "Lengkap", detail: hitungUnsur }
        : {
            state: "fail",
            label: "Belum lengkap",
            detail: `Belum ada ${unsurKurang.map((unsur) => SATGAS_UNSUR_LABEL[unsur].toLowerCase()).join(", ")}.`,
          },
    perempuan:
      total > 0 && perempuan * 2 >= total && lakiLaki > 0
        ? { state: "ok", label: `${perempuan} dari ${total}`, detail: `${perempuan} perempuan dan ${lakiLaki} laki-laki; perempuan tidak kurang dari separuh.` }
        : lakiLaki === 0 && total > 0
          ? { state: "fail", label: "Belum ada laki-laki", detail: "Satgas beranggotakan laki-laki dan perempuan." }
          : {
              state: "fail",
              label: `${perempuan} dari ${total}`,
              detail: `Perlu sekurang-kurangnya ${Math.ceil(total / 2)} anggota perempuan dari ${total} anggota.`,
            },
    bersih:
      options.mode === "draf"
        ? {
            state: "pending",
            label: "Diperiksa saat disimpan",
            detail: "Diperiksa sekali saat susunan disimpan, tanpa menampilkan nama atau alasan.",
          }
        : adaAnggotaTidakMemenuhiSyarat(anggota, personel)
          ? { state: "fail", label: "Tidak memenuhi", detail: `${PESAN_TIDAK_MEMENUHI} (${DEMO_WILAYAH.kankemenag}). Nama dan alasannya tidak ditampilkan.` }
          : {
              state: "ok",
              label: "Memenuhi syarat",
              detail: "Diperiksa otomatis dari data penanganan kasus, tanpa menampilkan nama atau alasan. Perwakilan santri dan mitra diperiksa lewat pernyataan dan rujukan.",
            },
    kompetensi:
      kompeten.length > 0
        ? {
            state: "ok",
            label: `${kompeten.length} anggota`,
            detail: kompeten
              .map((member) => `${member.kompetensi} (${member.nama}${member.unsur === "mitra" ? ", mitra" : ""})`)
              .join("; "),
          }
        : { state: "warning", label: "Belum ada", detail: "Sedapat mungkin ada latar BK, psikologi, kesehatan, atau hukum, atau mitra berkompetensi itu." },
    publikasi: options.berubahSejakSk
      ? { state: "warning", label: "Perlu diperbarui", detail: "Susunan berubah: cetak ulang papan informasi kanal sesudah SK perubahan." }
      : {
          state: "ok",
          label: "Terpasang",
          detail: `Susunan dan kontak di papan informasi ${options.publikasi.lokasi} lokasi sejak ${formatDateId(options.publikasi.sejak)}.`,
        },
    tembusan: options.berubahSejakSk
      ? { state: "warning", label: "Perlu dikirim", detail: "Tembusan SK perubahan dikirim ke Kankemenag begitu SK ditetapkan." }
      : { state: "ok", label: "Terkirim", detail: `Tembusan ke ${DEMO_WILAYAH.kankemenag} ${formatDateId(options.tembusan)}.` },
    pelatihan:
      belumLatih.length === 0
        ? { state: "ok", label: `${terlatih.length} dari ${total}`, detail: "Seluruh anggota sudah mendapat pelatihan dari mitra." }
        : {
            state: "warning",
            label: `${terlatih.length} dari ${total}`,
            detail: `${tanggalLatih ? `Dilatih ${formatDateId(tanggalLatih)}. ` : ""}Belum: ${belumLatih
              .map((member) => `${member.nama} (${SATGAS_UNSUR_LABEL[member.unsur].toLowerCase()})`)
              .join(", ")}.`,
          },
  };

  return KOMPOSISI_SATGAS.map((item) => ({
    id: item.id,
    title: item.title,
    ...(results[item.id] ?? { state: "pending" as const, label: "Belum diperiksa", detail: "" }),
  }));
}
