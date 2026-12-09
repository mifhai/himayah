"use client";

import type { ReactNode } from "react";
import { InboxIcon, PhoneIcon, QrCodeIcon, ShieldCheckIcon, UsersIcon, WhatsappIcon } from "@/components/icons";
import { QrCode } from "@/components/ui/qr-code";
import type { SatgasMember } from "@/lib/himayah/demo/people";
import { SATGAS } from "@/lib/himayah/demo/people";
import { DEMO_PESANTREN } from "@/lib/himayah/demo/pesantren";
import { KONTAK_NASIONAL } from "@/lib/himayah/juknis";
import { formatDateId } from "@/lib/formatters";
import { initialsOf } from "./case-logic";

/** Ukuran kertas cetak; hanya berlaku saat papan dicetak (area `.print-area` di globals.css). */
const PRINT_PAGE = "@media print { @page { size: A4 portrait; margin: 10mm; } }";

function Petugas({ member, label }: { member: SatgasMember | undefined; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border p-3">
      <span aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-50 text-lg font-bold text-primary-700">
        {member ? initialsOf(member.nama) : "?"}
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
        <span className="block text-sm font-semibold leading-snug">{member?.nama ?? "Belum ditunjuk"}</span>
        <span className="block text-xs text-muted-foreground">Satgas PPK {DEMO_PESANTREN.nama.replace("Pondok Pesantren ", "")}</span>
      </span>
    </div>
  );
}

function Kanal({ icon: Icon, title, children }: { icon: typeof PhoneIcon; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-2.5">
      <Icon size={18} className="mt-0.5 shrink-0 text-primary-600" />
      <div className="min-w-0 text-sm">
        <p className="font-semibold">{title}</p>
        <div className="text-xs text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}

/**
 * Papan informasi kanal pengaduan siap cetak A4 (LP-1, LP-6; Tabel 5.1; juknis Bab IX c): petugas penerima
 * laporan laki-laki dan perempuan, kanal internal, kanal eksternal, dan kalimat penutup juknis. Foto petugas
 * diganti inisial di prototipe.
 */
export function KanalPoster({
  penerimaL,
  penerimaP,
  kotak,
  formUrl,
  tabletLokasi,
  uptd,
  kankemenag,
  diverifikasi,
}: {
  penerimaL?: SatgasMember;
  penerimaP?: SatgasMember;
  kotak: { id: string; lokasi: string }[];
  formUrl: string;
  tabletLokasi: string;
  uptd?: { nama: string; kontak: string };
  kankemenag?: { nama: string; kontak: string };
  diverifikasi: string;
}) {
  return (
    <div className="print-area mx-auto w-full max-w-[210mm]">
      <style>{PRINT_PAGE}</style>
      <article
        aria-label="Papan informasi kanal pengaduan"
        className="flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm print:h-[277mm] print:rounded-none print:border-0 print:shadow-none"
      >
        <header className="space-y-2 bg-primary px-6 py-5 text-primary-foreground sm:px-8">
          <p className="text-xs font-medium uppercase tracking-wide opacity-90">
            {DEMO_PESANTREN.nama} · Satgas Pencegahan dan Penanganan Kekerasan
          </p>
          <h2 className="text-xl font-bold leading-tight sm:text-2xl">Siapa pun yang berbicara akan didengar dan dilindungi</h2>
          <p className="text-sm opacity-95">
            Kalau kamu atau temanmu disakiti, diancam, dipermalukan, atau disentuh dengan cara yang membuat tidak nyaman,
            ceritakan. Boleh tanpa menyebut nama.
          </p>
        </header>

        <div className="flex flex-1 flex-col gap-4 px-6 py-5 sm:px-8">
          <section className="space-y-2">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <UsersIcon size={16} className="text-primary-600" />
              Petugas Penerima Laporan
            </h3>
            <div className="grid gap-2 sm:grid-cols-2 print:grid-cols-2">
              <Petugas member={penerimaP} label="Petugas perempuan" />
              <Petugas member={penerimaL} label="Petugas laki-laki" />
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-bold">Di Dalam Pesantren</h3>
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] print:grid-cols-[minmax(0,1fr)_auto]">
              <div className="space-y-3">
                <Kanal icon={InboxIcon} title="Kotak pengaduan">
                  {kotak.map((item) => item.lokasi).join(" dan ")}. Tulis ceritamu, lipat, masukkan. Dibuka dua petugas Satgas.
                </Kanal>
                <Kanal icon={PhoneIcon} title={`Telepon atau pesan Satgas: ${DEMO_PESANTREN.nomorPengaduan}`}>
                  Nomor khusus Satgas, bukan nomor pribadi pengasuh.
                </Kanal>
                <Kanal icon={QrCodeIcon} title="Formulir daring">
                  Pindai kode di samping, atau pakai tablet di {tabletLokasi.toLowerCase()}. Tanpa nama pun boleh; kamu mendapat kode
                  lacak untuk melihat status laporanmu.
                </Kanal>
                <Kanal icon={UsersIcon} title="Wali kamar, guru BK, atau perawat klinik">
                  Mereka wajib meneruskan ceritamu kepada Satgas paling lama 1 × 24 jam.
                </Kanal>
              </div>
              <div className="flex flex-col items-center gap-1 justify-self-center">
                <QrCode value={formUrl} label="Kode QR formulir pengaduan daring" size={120} />
                <span className="text-xs text-muted-foreground">Formulir pengaduan</span>
              </div>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-bold">Di Luar Pesantren</h3>
            <ul className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2 print:grid-cols-2">
              <li>
                <span className="font-semibold">{KONTAK_NASIONAL.sapa.title}</span>
                <span className="block text-xs text-muted-foreground">{KONTAK_NASIONAL.sapa.detail}</span>
              </li>
              <li>
                <span className="font-semibold">Polisi {KONTAK_NASIONAL.polisi.kontak}</span>
                <span className="block text-xs text-muted-foreground">{KONTAK_NASIONAL.polisi.detail}</span>
              </li>
              <li>
                <span className="flex items-center gap-1 font-semibold">
                  <WhatsappIcon size={14} className="text-primary-600" />
                  Telepontren {KONTAK_NASIONAL.telepontren.kontak}
                </span>
                <span className="block text-xs text-muted-foreground">{KONTAK_NASIONAL.telepontren.detail}</span>
              </li>
              {uptd ? (
                <li>
                  <span className="font-semibold">{uptd.nama}</span>
                  <span className="block text-xs text-muted-foreground">{uptd.kontak} · pendampingan gratis</span>
                </li>
              ) : null}
              {kankemenag ? (
                <li>
                  <span className="font-semibold">{kankemenag.nama}</span>
                  <span className="block text-xs text-muted-foreground">{kankemenag.kontak} · bila tidak percaya Satgas pesantren</span>
                </li>
              ) : null}
            </ul>
          </section>

          <section className="mt-auto flex gap-2.5 rounded-xl bg-primary-50 p-3 text-sm text-primary-700">
            <ShieldCheckIcon size={18} className="mt-0.5 shrink-0" />
            <p>
              <span className="font-semibold">Kamu tidak akan dihukum, dikeluarkan, atau dipersulit karena melapor.</span> Namamu dan
              ceritamu dirahasiakan dan hanya diketahui petugas yang menolongmu.
            </p>
          </section>
        </div>

        <footer className="border-t border-border px-6 py-2.5 text-xs text-muted-foreground sm:px-8">
          Diverifikasi Satgas PPK {formatDateId(diverifikasi)} · SK {SATGAS.skNomor} · Prototipe HIMAYAH: nomor UPTD PPA dan
          Kankemenag di papan ini data contoh.
        </footer>
      </article>
    </div>
  );
}
