import { cn } from "@/lib/utils";
import { cssVars } from "./css-vars";
import { archPath } from "./geometry";
import styles from "./landing.module.css";

interface Lamp {
  x: number;
  y: number;
  w: number;
  h: number;
  arch?: boolean;
  /** Jendela yang lampunya padam */
  dim?: boolean;
  /** Jeda kedip dalam detik; tanpa ini lampu menyala tetap */
  twinkle?: number;
}

const row = (xs: readonly number[], y: number, w: number, h: number, options: Record<number, Partial<Lamp>> = {}) =>
  xs.map((x, index): Lamp => ({ x, y, w, h, ...options[index] }));

/** Jendela yang menyala. Posisinya tetap, supaya HTML dari server dan browser sama. */
const LAMPS: readonly Lamp[] = [
  // Asrama kiri belakang
  ...row([112, 142, 172, 202, 232, 262], 302, 12, 16, { 1: { twinkle: 2.2 }, 3: { dim: true } }),
  // Asrama kiri
  ...row([318, 352, 386, 420, 454, 488, 522, 556], 290, 13, 18, {
    2: { dim: true },
    4: { twinkle: 1.2 },
    5: { dim: true },
  }),
  // Dinding masjid di antara dua atap
  ...row([711, 739, 767, 795, 823, 851, 879], 262, 10, 17, {}).map((lamp) => ({ ...lamp, arch: true })),
  // Serambi masjid
  ...row([676, 706, 736, 852, 882, 912], 316, 12, 20, {}).map((lamp) => ({ ...lamp, arch: true })),
  { x: 786, y: 310, w: 28, h: 38, arch: true },
  // Menara
  { x: 1007, y: 212, w: 8, h: 14, arch: true, twinkle: 1.8 },
  { x: 1007, y: 252, w: 8, h: 14, arch: true },
  // Asrama kanan
  ...row([1074, 1106, 1138, 1170, 1202, 1234, 1266, 1298], 292, 13, 18, {
    1: { dim: true },
    3: { twinkle: 3.4 },
    6: { dim: true },
    7: { twinkle: 0.6 },
  }),
  // Rumah joglo
  ...row([1408, 1432, 1502, 1526], 306, 12, 16, { 0: { twinkle: 4.1 } }),
  { x: 1459, y: 314, w: 16, h: 34 },
];

// var() tidak berlaku di atribut presentasi SVG, jadi warnanya lewat `style`.
const GLOW_CENTER = { stopColor: "var(--landing-gold)", stopOpacity: 0.45 };
const GLOW_EDGE = { stopColor: "var(--landing-gold)", stopOpacity: 0 };

/**
 * Siluet pesantren abstrak: masjid beratap tumpang tiga, menara, asrama, rumah joglo, gapura, dan
 * pohon kelapa, dengan lampu jendela yang menyala. Tiga lapis bergeser berbeda saat digulir.
 */
export function PesantrenSilhouette({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 360"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="pesantren-door-glow">
          <stop offset="0" style={GLOW_CENTER} />
          <stop offset="1" style={GLOW_EDGE} />
        </radialGradient>
      </defs>

      <g className={styles.silhouetteFar}>
        <path d="M0 262 C120 238 232 246 330 238 C430 230 524 252 642 246 C760 240 862 222 980 228 C1100 234 1192 212 1302 220 C1412 228 1502 212 1600 224 V360 H0 Z" />
        <path d="M168 246 L196 228 L286 228 L314 246 V262 H168 Z" />
        <path d="M1172 230 L1198 214 L1276 214 L1302 230 V252 H1172 Z" />
        <path d="M1438 228 C1438 206 1482 206 1482 228 Z" />
        <rect x="1459" y="192" width="2" height="16" />
      </g>

      <g className={styles.silhouetteMid}>
        {/* Asrama */}
        <path d="M84 290 L118 266 L270 266 L304 290 Z" />
        <rect x="96" y="288" width="196" height="60" />
        <path d="M286 276 L336 242 L554 242 L604 276 Z" />
        <rect x="300" y="274" width="290" height="74" />
        <path d="M1042 280 L1090 248 L1302 248 L1350 280 Z" />
        <rect x="1056" y="278" width="280" height="70" />
        {/* Masjid beratap tumpang tiga dengan mustaka */}
        <rect x="696" y="250" width="208" height="60" />
        <path d="M664 258 L738 216 L862 216 L936 258 Z" />
        <rect x="744" y="204" width="112" height="14" />
        <path d="M730 208 L776 180 L824 180 L870 208 Z" />
        <rect x="782" y="170" width="36" height="12" />
        <path d="M766 174 L800 140 L834 174 Z" />
        <rect x="798.5" y="116" width="3" height="26" />
        <circle cx="800" cy="114" r="5" />
        <path d="M640 306 L682 282 L918 282 L960 306 Z" />
        <rect x="654" y="304" width="292" height="44" />
        {/* Menara */}
        <rect x="994" y="300" width="34" height="48" />
        <rect x="999" y="190" width="24" height="112" />
        <rect x="990" y="184" width="42" height="8" rx="2" />
        <rect x="1003" y="150" width="16" height="36" />
        <path d="M1000 153 Q1011 118 1022 153 Z" />
        <rect x="1009.75" y="102" width="2.5" height="22" />
        {/* Rumah joglo */}
        <path d="M1376 296 L1414 280 L1436 252 L1498 252 L1520 280 L1558 296 Z" />
        <rect x="1392" y="294" width="150" height="54" />
        {/* Pohon */}
        <circle cx="30" cy="304" r="24" />
        <circle cx="58" cy="290" r="28" />
        <circle cx="82" cy="310" r="18" />
        <circle cx="958" cy="300" r="18" />
        <circle cx="976" cy="288" r="16" />
        <circle cx="1572" cy="300" r="22" />
        <circle cx="1594" cy="312" r="18" />
        <g fill="none" stroke="currentColor" strokeLinecap="round">
          <path d="M630 348 C632 312 624 282 636 240" strokeWidth="5" />
          <path
            d="M636 240 Q610 228 590 242 M636 240 Q614 214 592 214 M636 240 Q644 210 666 206 M636 240 Q666 226 684 242 M636 240 Q652 220 676 222 M636 240 Q628 218 612 222"
            strokeWidth="3.5"
          />
          <path d="M1366 348 C1368 314 1360 288 1372 248" strokeWidth="5" />
          <path
            d="M1372 248 Q1346 236 1326 250 M1372 248 Q1350 222 1328 222 M1372 248 Q1380 218 1402 214 M1372 248 Q1402 234 1420 250 M1372 248 Q1388 228 1412 230"
            strokeWidth="3.5"
          />
        </g>

        <g className={styles.lamps}>
          {LAMPS.map((lamp) => (
            <path
              key={`${lamp.x}-${lamp.y}`}
              d={lamp.arch ? archPath(lamp.x, lamp.y, lamp.w, lamp.h) : `M${lamp.x} ${lamp.y} h${lamp.w} v${lamp.h} h${-lamp.w} Z`}
              className={cn(lamp.dim && styles.lampDim, lamp.twinkle !== undefined && styles.lampTwinkle)}
              style={lamp.twinkle !== undefined ? cssVars({ "--twinkle-delay": `${lamp.twinkle}s` }) : undefined}
            />
          ))}
        </g>
        <circle cx="800" cy="326" r="78" fill="url(#pesantren-door-glow)" />
      </g>

      <g className={styles.silhouetteFront}>
        <path d="M0 338 C260 328 520 344 800 338 C1080 332 1340 346 1600 336 V360 H0 Z" />
        <path d="M446 352 V308 Q446 284 474 276 Q502 284 502 308 V352 H492 V310 Q492 294 474 288 Q456 294 456 310 V352 Z" />
        <rect x="300" y="330" width="146" height="10" rx="2" />
        <rect x="502" y="330" width="138" height="10" rx="2" />
        <circle cx="150" cy="340" r="14" />
        <circle cx="174" cy="344" r="10" />
        <circle cx="706" cy="342" r="12" />
        <circle cx="1180" cy="342" r="14" />
        <circle cx="1204" cy="346" r="10" />
        <circle cx="1462" cy="344" r="12" />
      </g>
    </svg>
  );
}
