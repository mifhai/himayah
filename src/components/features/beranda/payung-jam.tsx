import { panelPayung, rusukPayung, tepiPayung, titik } from "@/components/ui/payung-bentuk";
import { cn } from "@/lib/utils";

const RUSUK = 24;
const DERAJAT = 360 / RUSUK;
const LUAR = 100;
const DALAM = 37;
const LEKUK = 0.014;

const PANEL = Array.from({ length: RUSUK }, (_, jam) => panelPayung(RUSUK, jam, DALAM, LUAR, LEKUK));
const LIPATAN = PANEL.filter((_, jam) => jam % 2 === 1).join("");
const GARIS = rusukPayung(RUSUK, DALAM, LUAR);
const RENDA = [58, 79].map((jari) => tepiPayung(RUSUK, jari, LEKUK));
const UJUNG = Array.from({ length: RUSUK }, (_, jam) => titik(LUAR, jam * DERAJAT));

const siang = (jam: number) => jam >= 6 && jam < 18;
const angka = (nilai: number) => nilai.toFixed(2);

/**
 * Payung 24 rusuk dilihat dari atas sebagai jam sehari penuh: 00 di atas, 12 di bawah, sisi malamnya lebih gelap.
 * Panel yang menyala adalah jam tempat sebuah batas waktu jatuh. Hanya gambar; isinya ada di daftar di sampingnya.
 */
export function PayungJam({
  jam,
  menit,
  batas,
  disorot,
  onSorot,
  className,
}: {
  /** Jam dan menit sekarang (WIB) */
  jam: number;
  menit: number;
  /** Banyaknya batas waktu pada tiap jam, 0 sampai 23 */
  batas: readonly number[];
  /** Jam yang sedang disorot di daftar */
  disorot: number | null;
  onSorot: (jam: number | null) => void;
  className?: string;
}) {
  const jarum = (jam + menit / 60) * DERAJAT;
  const [xPangkal, yPangkal] = titik(DALAM, jarum);
  const [xUjung, yUjung] = titik(LUAR + 7, jarum);

  return (
    <svg viewBox="-130 -130 260 260" aria-hidden="true" focusable="false" className={cn("select-none", className)}>
      {/* Pusat payung ada di titik nol koordinatnya, jadi mengembangnya dari sana. */}
      <g className="origin-top-left animate-mengembang [transform-box:view-box] motion-reduce:animate-none">
        {PANEL.map((panel, i) => (
          <path key={i} d={panel} className={siang(i) ? "fill-payung-hijau" : "fill-payung-rimba"} />
        ))}
        <path d={LIPATAN} className="fill-kubah" opacity={0.12} />
        {PANEL.map((panel, i) =>
          batas[i] ? (
            <path
              key={i}
              d={panel}
              onPointerEnter={() => onSorot(i)}
              onPointerLeave={() => onSorot(null)}
              className="fill-payung-emas transition-[scale] duration-300 ease-pegas motion-reduce:transition-none"
              style={{ scale: disorot === i ? 1.08 : 1.02 }}
            />
          ) : null
        )}
        <g pointerEvents="none">
          {RENDA.map((renda) => (
            <path key={renda.slice(0, 12)} d={renda} fill="none" className="stroke-kubah" strokeWidth={1.4} opacity={0.35} />
          ))}
          <path d={GARIS} className="stroke-kubah" strokeWidth={0.9} opacity={0.55} />
          {UJUNG.map(([x, y], i) => (
            <circle key={i} cx={angka(x)} cy={angka(y)} r={1.7} className="fill-payung-bambu" />
          ))}
          {batas.map((jumlah, i) => {
            if (jumlah < 2) return null;
            const [x, y] = titik(89, (i + 0.5) * DERAJAT);
            return (
              <text key={i} x={angka(x)} y={angka(y)} textAnchor="middle" dominantBaseline="central" fontSize={10} className="fill-warning-solid-foreground font-bold">
                {jumlah}
              </text>
            );
          })}
          <line x1={angka(xPangkal)} y1={angka(yPangkal)} x2={angka(xUjung)} y2={angka(yUjung)} className="stroke-payung-kertas" strokeWidth={3.4} strokeLinecap="round" />
          <circle cx={angka(xUjung)} cy={angka(yUjung)} r={4.6} className="fill-payung-kertas" />
        </g>
      </g>
      <circle r={DALAM - 1} className="fill-kubah stroke-payung-kertas" strokeWidth={1.6} />
      <text y={-3} textAnchor="middle" dominantBaseline="central" fontSize={22} className="judul fill-kubah-teks">
        {String(jam).padStart(2, "0")}.{String(menit).padStart(2, "0")}
      </text>
      <text y={15} textAnchor="middle" dominantBaseline="central" fontSize={8.5} className="fill-kubah-lembut font-medium">
        WIB
      </text>
      {[0, 6, 12, 18].map((label) => {
        const [x, y] = titik(119, label * DERAJAT);
        return (
          <text key={label} x={angka(x)} y={angka(y)} textAnchor="middle" dominantBaseline="central" fontSize={10} className="fill-kubah-lembut font-medium">
            {String(label).padStart(2, "0")}
          </text>
        );
      })}
    </svg>
  );
}
