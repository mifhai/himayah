"use client";

import { DocumentPaper, KopPesantren } from "@/components/features/safeguard/safeguard-r1-ui";
import type { SatgasState } from "@/components/features/safeguard/safeguard-r1-store";
import { formatDateId } from "@/lib/formatters";
import { DEMO_PESANTREN, DEMO_WILAYAH } from "@/lib/himayah/demo/pesantren";
import { DEMO_USERS, SATGAS_UNSUR_LABEL } from "@/lib/himayah/demo/people";
import { TUGAS_SATGAS } from "@/lib/himayah/demo/safeguard-extra";
import { JUKNIS, LARANGAN_SATGAS } from "@/lib/himayah/juknis";

const JABATAN_LABEL = { ketua: "Ketua", sekretaris: "Sekretaris", anggota: "Anggota" } as const;

/** SK pembentukan Satgas PPK siap cetak (GD-4). Selama susunan berubah tanpa SK baru, tercetak sebagai draf. */
export function SatgasSkDocument({ satgas }: { satgas: SatgasState }) {
  const draf = satgas.berubahSejakSk;
  return (
    <DocumentPaper>
      <KopPesantren />
      <div className="space-y-0.5 text-center">
        {draf ? <p className="text-xs font-semibold uppercase tracking-wide">Draf SK perubahan</p> : null}
        <p className="font-bold uppercase">Keputusan Pimpinan {DEMO_PESANTREN.nama}</p>
        <p>Nomor {draf ? "...................." : satgas.skNomor}</p>
        <p className="font-bold uppercase">tentang</p>
        <p className="font-bold uppercase">Pembentukan Satuan Tugas Pencegahan dan Penanganan Kekerasan</p>
      </div>

      <section className="grid grid-cols-[7rem_1fr] gap-x-2 gap-y-2">
        <p className="font-semibold">Menimbang</p>
        <p>
          bahwa untuk melindungi santri dari segala bentuk kekerasan dan menjalankan petunjuk teknis pelindungan santri, perlu
          membentuk Satuan Tugas Pencegahan dan Penanganan Kekerasan dengan surat keputusan pimpinan;
        </p>
        <p className="font-semibold">Mengingat</p>
        <p>
          {JUKNIS.nomor} tentang {JUKNIS.judul};
        </p>
      </section>

      <p className="text-center font-bold uppercase">Memutuskan</p>

      <section className="space-y-2">
        <p>
          <span className="font-semibold">Kesatu.</span> Membentuk Satuan Tugas Pencegahan dan Penanganan Kekerasan (Satgas
          PPK) {DEMO_PESANTREN.nama} dengan susunan sebagai berikut:
        </p>
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              {["No", "Nama", "Unsur", "Jabatan", "Penerima laporan"].map((head) => (
                <th key={head} scope="col" className="border border-border px-2 py-1.5 text-left font-semibold">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {satgas.anggota.map((member, index) => (
              <tr key={member.id}>
                <td className="border border-border px-2 py-1.5 tabular-nums">{index + 1}</td>
                <td className="border border-border px-2 py-1.5">{member.nama}</td>
                <td className="border border-border px-2 py-1.5">{SATGAS_UNSUR_LABEL[member.unsur]}</td>
                <td className="border border-border px-2 py-1.5">{JABATAN_LABEL[member.jabatan]}</td>
                <td className="border border-border px-2 py-1.5">{member.penerimaLaporan ? "Ya" : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="space-y-1.5 break-inside-avoid">
        <p>
          <span className="font-semibold">Kedua.</span> Satgas PPK bertugas:
        </p>
        <ol className="list-[lower-alpha] space-y-1 pl-6">
          {TUGAS_SATGAS.map((tugas) => (
            <li key={tugas.id}>{tugas.title};</li>
          ))}
        </ol>
      </section>

      <section className="space-y-1.5 break-inside-avoid">
        <p>
          <span className="font-semibold">Ketiga.</span> Anggota Satgas PPK dilarang:
        </p>
        <ol className="list-[lower-alpha] space-y-1 pl-6">
          {LARANGAN_SATGAS.map((larangan) => (
            <li key={larangan.id}>
              {larangan.title}
              {larangan.detail ? `; ${larangan.detail.charAt(0).toLowerCase()}${larangan.detail.slice(1)}` : ""}
            </li>
          ))}
        </ol>
      </section>

      <p>
        <span className="font-semibold">Keempat.</span> Perwakilan santri bertugas di bidang pencegahan, yaitu sosialisasi dan
        pemetaan titik rawan, dan tidak menangani atau membuka berkas kasus.
      </p>
      <p>
        <span className="font-semibold">Kelima.</span> Keputusan ini berlaku sejak tanggal ditetapkan; susunan dan kontak Satgas
        diumumkan kepada seluruh warga pesantren dan orang tua.
      </p>

      <footer className="flex justify-end pt-2 break-inside-avoid">
        <div className="w-64 space-y-1">
          <p>Ditetapkan di {DEMO_PESANTREN.kecamatan}</p>
          <p>pada tanggal {draf ? "...................." : formatDateId(satgas.skTanggal)}</p>
          <p className="pt-1">Pimpinan {DEMO_PESANTREN.nama},</p>
          <div className="h-14" aria-hidden />
          <p className="font-semibold">({DEMO_USERS.pimpinan.name})</p>
        </div>
      </footer>

      <section className="space-y-1 text-xs break-inside-avoid">
        <p className="font-semibold">Tembusan:</p>
        <p>Kepala {DEMO_WILAYAH.kankemenag}</p>
      </section>
    </DocumentPaper>
  );
}
