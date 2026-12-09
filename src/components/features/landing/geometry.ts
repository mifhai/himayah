/* Bentuk geometris yang dipakai beberapa gambar di landing page. */

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Bintang segi delapan (dua persegi bertumpuk) di kotak 24 x 24, dihitung sekali supaya sama
 * persis di server dan browser.
 */
export const OCTAGRAM_24 =
  "M12 1 L15.22 4.22 L19.78 4.22 L19.78 8.78 L23 12 L19.78 15.22 L19.78 19.78 L15.22 19.78 L12 23 L8.78 19.78 L4.22 19.78 L4.22 15.22 L1 12 L4.22 8.78 L4.22 4.22 L8.78 4.22 Z";

/** Garis luar bintang segi delapan berpusat di (cx, cy). Hanya untuk komponen server. */
export function octagramPath(cx: number, cy: number, radius: number): string {
  // Titik potong dua persegi berada di r * cos(45°) / cos(22,5°).
  const inner = radius * 0.7654;
  const points = Array.from({ length: 16 }, (_, index) => {
    const angle = -Math.PI / 2 + (index * Math.PI) / 8;
    const r = index % 2 === 0 ? radius : inner;
    return `${round(cx + Math.cos(angle) * r)} ${round(cy + Math.sin(angle) * r)}`;
  });
  return `M${points.join(" L")} Z`;
}

/**
 * Kubah dua tingkat seperti bingkai logo HIMAYAH, dari kaki kiri ke kaki kanan. Koordinatnya
 * dinormalkan dari jalur bingkai di `public/images/logo-only.svg`.
 */
export function domePath(cx: number, base: number, halfWidth: number, height: number): string {
  const p = (u: number, v: number) => `${round(cx + u * halfWidth)} ${round(base - v * height)}`;
  return [
    `M${p(-1, 0)}`,
    `L${p(-1, 0.4503)}`,
    `C${p(-1, 0.5236)} ${p(-0.8958, 0.5681)} ${p(-0.6944, 0.5864)}`,
    `C${p(-0.7431, 0.6335)} ${p(-0.7639, 0.6911)} ${p(-0.7153, 0.7435)}`,
    `C${p(-0.6667, 0.7932)} ${p(-0.5694, 0.8298)} ${p(-0.4375, 0.8691)}`,
    `L${p(0, 1)}`,
    `L${p(0.4375, 0.8691)}`,
    `C${p(0.5694, 0.8298)} ${p(0.6667, 0.7932)} ${p(0.7153, 0.7435)}`,
    `C${p(0.7639, 0.6911)} ${p(0.7431, 0.6335)} ${p(0.6944, 0.5864)}`,
    `C${p(0.8958, 0.5681)} ${p(1, 0.5236)} ${p(1, 0.4503)}`,
    `L${p(1, 0)}`,
  ].join(" ");
}

/** Jendela berpuncak lengkung. */
export function archPath(x: number, y: number, width: number, height: number): string {
  const r = width / 2;
  return `M${x} ${y + height} V${y + r} A${r} ${r} 0 0 1 ${x + width} ${y + r} V${y + height} Z`;
}
