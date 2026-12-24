#!/usr/bin/env node
/**
 * Membuat semua berkas logo dari satu bentuk, `src/components/layout/logo-bentuk.ts`, dan token warnanya di
 * `src/app/globals.css`:
 *
 * - `src/app/icon.svg`, `favicon.ico`, dan `apple-icon.png` untuk tab peramban dan layar utama ponsel;
 * - `docs/logo/` untuk dipakai di luar aplikasi: surat, poster, paparan, dan foto profil.
 *
 * Jalankan hanya bila bentuk atau warnanya berubah: node scripts/logo.mjs
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { LOGO, LOGO_KECIL } from "../src/components/layout/logo-bentuk.ts";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP = join(AKAR, "src/app");
const DOCS = join(AKAR, "docs/logo");

const css = readFileSync(join(APP, "globals.css"), "utf8");
const token = (nama) => css.match(new RegExp(`--${nama}: (#[0-9a-f]{6});`))[1];
const TERANG = { payung: token("logo-payung"), anak: token("logo-anak"), tulisan: token("logo-tulisan") };
const GELAP = { payung: token("logo-payung-terang"), anak: token("logo-anak"), tulisan: token("logo-tulisan-terang") };
const SATU = { payung: token("logo-tulisan"), anak: token("logo-tulisan"), tulisan: token("logo-tulisan") };
const KERTAS = token("depan-kertas");

const jejak = (d, warna) => `<path fill="${warna}" d="${d}"/>`;
const svg = (lebar, tinggi, isi) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lebar} ${tinggi}">${isi}</svg>\n`;
const ikon = (warna) => jejak(LOGO.payung, warna.payung) + jejak(LOGO.anak, warna.anak);
const png = (isi, lebar, tinggi) => sharp(Buffer.from(isi), { density: 900 }).resize(lebar, tinggi).png({ compressionLevel: 9 }).toBuffer();

/** Ikon di tengah petak persegi berwarna kertas; `isi` bagian petak yang dipakai ikonnya, `bulat` jari-jari sudutnya. */
function petak(isi, bulat, { lebar, tinggi }, gambar) {
  const sisi = Math.max(lebar, tinggi) / isi;
  return svg(sisi, sisi, `<rect width="${sisi}" height="${sisi}" rx="${sisi * bulat}" fill="${KERTAS}"/><g transform="translate(${(sisi - lebar) / 2} ${(sisi - tinggi) / 2})">${gambar}</g>`);
}

/** Berkas .ico berisi beberapa PNG. */
function ico(gambar) {
  const kepala = Buffer.alloc(6 + 16 * gambar.length);
  kepala.writeUInt16LE(1, 2);
  kepala.writeUInt16LE(gambar.length, 4);
  let letak = kepala.length;
  gambar.forEach(({ sisi, data }, i) => {
    const at = 6 + 16 * i;
    kepala.writeUInt8(sisi, at);
    kepala.writeUInt8(sisi, at + 1);
    kepala.writeUInt16LE(1, at + 4);
    kepala.writeUInt16LE(32, at + 6);
    kepala.writeUInt32LE(data.length, at + 8);
    kepala.writeUInt32LE(letak, at + 12);
    letak += data.length;
  });
  return Buffer.concat([kepala, ...gambar.map(({ data }) => data)]);
}

const tulis = (folder, nama, isi) => {
  writeFileSync(join(folder, nama), isi);
  console.log(`${join(folder, nama).slice(AKAR.length + 1)}  ${(Buffer.byteLength(isi) / 1024).toFixed(1)} KB`);
};

// Tab peramban: hijaunya menyesuaikan tab gelap. Safari dan peramban lama memakai favicon.ico, yang berpetak kertas
// supaya terbaca di tab terang maupun gelap.
const { sisi } = LOGO_KECIL;
tulis(
  APP,
  "icon.svg",
  svg(
    sisi,
    sisi,
    `<style>.p{fill:${TERANG.payung}}@media (prefers-color-scheme:dark){.p{fill:${GELAP.payung}}}</style><path class="p" d="${LOGO_KECIL.payung}"/>${jejak(LOGO_KECIL.anak, TERANG.anak)}`,
  ),
);
const kecil = petak(0.9, 0.2, { lebar: sisi, tinggi: sisi }, jejak(LOGO_KECIL.payung, TERANG.payung) + jejak(LOGO_KECIL.anak, TERANG.anak));
tulis(APP, "favicon.ico", ico(await Promise.all([16, 32, 48].map(async (ukuran) => ({ sisi: ukuran, data: await png(kecil, ukuran, ukuran) })))));
// Layar utama iPhone membulatkan sudutnya sendiri, jadi petaknya penuh.
tulis(APP, "apple-icon.png", await png(petak(0.66, 0, LOGO.ikon, ikon(TERANG)), 180, 180));

mkdirSync(DOCS, { recursive: true });
for (const [akhiran, warna] of [["", TERANG], ["-latar-gelap", GELAP], ["-satu-warna", SATU]]) {
  const { ikon: kotak, lengkap } = LOGO;
  const logo = svg(lengkap.lebar, lengkap.tinggi, ikon(warna) + jejak(LOGO.tulisan, warna.tulisan));
  const lambang = svg(kotak.lebar, kotak.tinggi, ikon(warna));
  tulis(DOCS, `himayah-logo${akhiran}.svg`, logo);
  tulis(DOCS, `himayah-logo${akhiran}.png`, await png(logo, lengkap.lebar * 4, lengkap.tinggi * 4));
  tulis(DOCS, `himayah-ikon${akhiran}.svg`, lambang);
  tulis(DOCS, `himayah-ikon${akhiran}.png`, await png(lambang, kotak.lebar * 8, kotak.tinggi * 8));
}
tulis(DOCS, "himayah-foto-profil.png", await png(petak(0.6, 0, LOGO.ikon, ikon(TERANG)), 1024, 1024));
