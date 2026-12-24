/**
 * Bentuk payung dilihat dari atas, untuk SVG. Pusatnya (0, 0), sudut 0 di atas dan bertambah searah jarum jam. Semua
 * angka dibulatkan, supaya tulisannya sama di server dan di peramban.
 */

const angka = (nilai: number) => nilai.toFixed(2);

/** Letak satu titik dari jari-jari dan sudut (derajat). */
export function titik(jari: number, derajat: number): [x: number, y: number] {
  const sudut = ((derajat - 90) * Math.PI) / 180;
  return [jari * Math.cos(sudut), jari * Math.sin(sudut)];
}

const tulis = (jari: number, derajat: number) => titik(jari, derajat).map(angka).join(" ");

/**
 * Titik kendali lengkung di antara dua ujung rusuk. Kain payung tertarik ke dalam di antara rusuknya; `lekuk` 0 berarti
 * lurus.
 */
function kendali(jari: number, lebar: number, lekuk: number): number {
  const tengah = jari * Math.cos((lebar * Math.PI) / 360);
  return tengah * (1 - 2 * lekuk);
}

/** Satu panel kain di antara dua rusuk, dari jari-jari `dalam` sampai `luar`. */
export function panelPayung(rusuk: number, urutan: number, dalam: number, luar: number, lekuk: number): string {
  const lebar = 360 / rusuk;
  const awal = urutan * lebar;
  const akhir = awal + lebar;
  const tengah = awal + lebar / 2;
  const tepi = `L${tulis(luar, awal)}Q${tulis(kendali(luar, lebar, lekuk), tengah)} ${tulis(luar, akhir)}`;
  if (dalam <= 0) return `M0 0${tepi}Z`;
  return `M${tulis(dalam, awal)}${tepi}L${tulis(dalam, akhir)}Q${tulis(kendali(dalam, lebar, lekuk), tengah)} ${tulis(dalam, awal)}Z`;
}

/** Tepi seluruh payung: lengkung ke dalam di antara ujung-ujung rusuk. */
export function tepiPayung(rusuk: number, jari: number, lekuk: number): string {
  const lebar = 360 / rusuk;
  let jejak = `M${tulis(jari, 0)}`;
  for (let i = 0; i < rusuk; i++) jejak += `Q${tulis(kendali(jari, lebar, lekuk), (i + 0.5) * lebar)} ${tulis(jari, (i + 1) * lebar)}`;
  return `${jejak}Z`;
}

/** Juring dari sudut `awal` sampai `akhir`, untuk memotong bagian payung yang menyala. */
export function juring(awal: number, akhir: number, jari: number): string {
  if (akhir - awal >= 359.9) return `M0 ${angka(-jari)}A${jari} ${jari} 0 1 1 -0.01 ${angka(-jari)}Z`;
  return `M0 0L${tulis(jari, awal)}A${jari} ${jari} 0 ${akhir - awal > 180 ? 1 : 0} 1 ${tulis(jari, akhir)}Z`;
}

/** Garis rusuk dari pusat ke tiap ujung. */
export function rusukPayung(rusuk: number, dalam: number, luar: number): string {
  return Array.from({ length: rusuk }, (_, i) => `M${tulis(dalam, (i * 360) / rusuk)}L${tulis(luar, (i * 360) / rusuk)}`).join("");
}
