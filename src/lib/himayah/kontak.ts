/**
 * Nomor pertolongan di halaman publik (juknis Tabel 5.1 dan Lampiran 6). Nomornya diambil dari `KONTAK_NASIONAL`, jangan
 * ditulis ulang di sini. Komponen klien di halaman depan dan halaman masuk menerimanya lewat props, supaya acuan
 * juknis tidak ikut terkirim ke peramban.
 */
import { KONTAK_NASIONAL } from "@/lib/himayah/juknis";

export interface Kontak {
  id: "polisi" | "sapa" | "telepontren";
  /** Nama pendek di bilah pertolongan (`HelpBar`) */
  short: string;
  name: string;
  number: string;
  when: string;
  href: string;
  whatsapp: boolean;
}

const telepon = (nomor: string) => `tel:${nomor}`;
const whatsapp = (nomor: string) => `https://wa.me/62${nomor.replace(/\D/g, "").replace(/^0/, "")}`;

const POLISI: Kontak = {
  id: "polisi",
  short: "Polisi",
  name: "Polisi",
  number: KONTAK_NASIONAL.polisi.kontak,
  when: "Ada bahaya sekarang. Gratis, 24 jam.",
  href: telepon(KONTAK_NASIONAL.polisi.kontak),
  whatsapp: false,
};

export const SAPA: Kontak = {
  id: "sapa",
  short: "SAPA",
  name: "SAPA, Kementerian PPPA",
  number: KONTAK_NASIONAL.sapa.kontak,
  when: "Mengadu atau bertanya soal kekerasan. Gratis, 24 jam.",
  href: telepon(KONTAK_NASIONAL.sapa.kontak),
  whatsapp: false,
};

const TELEPONTREN: Kontak = {
  id: "telepontren",
  short: "Telepontren",
  name: "Telepontren, Kementerian Agama",
  number: KONTAK_NASIONAL.telepontren.kontak,
  when: "Melaporkan kekerasan di pesantren lewat WhatsApp.",
  href: whatsapp(KONTAK_NASIONAL.telepontren.kontak),
  whatsapp: true,
};

/** Urut dari yang paling mendesak. */
export const KONTAK: readonly Kontak[] = [POLISI, SAPA, TELEPONTREN];
