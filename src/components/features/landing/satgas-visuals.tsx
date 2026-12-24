import { cssVars } from "./css-vars";
import { domePath, octagramPath } from "./geometry";
import styles from "./landing.module.css";
import type { SatgasVisualKind } from "./content";

/* Gambar kecil beranimasi di tiap kartu satgas. Tanpa gerak, gambar tampil dalam keadaan akhirnya. */

const GUARD_DOMES = [
  { halfWidth: 34, height: 74, opacity: 0.95 },
  { halfWidth: 56, height: 112, opacity: 0.7 },
  { halfWidth: 78, height: 150, opacity: 0.45 },
] as const;

/** Penanggung jawab: lapis perlindungan berbentuk kubah tersusun di sekeliling satu cahaya. */
function GuardVisual() {
  return (
    <svg viewBox="0 0 320 220" className={styles.visualSvg} aria-hidden="true" focusable="false">
      <path d="M48 196 H272" className={styles.visualBase} />
      {GUARD_DOMES.map((dome, index) => (
        <path
          key={dome.height}
          d={domePath(160, 196, dome.halfWidth, dome.height)}
          pathLength={1}
          strokeOpacity={dome.opacity}
          className={styles.guardDome}
          style={cssVars({ "--i": index })}
        />
      ))}
      <circle cx="160" cy="160" r="16" className={styles.guardPulse} />
      <path d={octagramPath(160, 160, 14)} className={styles.guardStar} />
    </svg>
  );
}

const SHIELD =
  "M252 74 C262 79 274 82 284 84 V110 C284 134 268 148 252 154 C236 148 220 134 220 110 V84 C230 82 242 79 252 74 Z";

/** Pendamping korban: pesan berangkat dari balon percakapan dan tiba dengan aman di perisai. */
function LaporVisual() {
  return (
    <svg viewBox="0 0 320 220" className={styles.visualSvg} aria-hidden="true" focusable="false">
      <path d="M100 112 C134 56 186 56 220 108" className={styles.laporPath} />
      <g className={styles.laporBubble}>
        <rect x="30" y="98" width="70" height="46" rx="16" />
        <path d="M46 140 L42 156 L62 143" />
      </g>
      {[52, 65, 78].map((cx, index) => (
        <circle key={cx} cx={cx} cy="121" r="4" className={styles.laporDot} style={cssVars({ "--i": index })} />
      ))}
      <path d={SHIELD} className={styles.laporShield} />
      <path d="M238 114 L248 124 L266 102" pathLength={1} className={styles.laporCheck} />
      <g className={styles.laporTravelX}>
        <g className={styles.laporTravelY}>
          <g className={styles.laporTraveler}>
            <circle r="13" className={styles.laporGlow} />
            <circle r="5" />
          </g>
        </g>
      </g>
    </svg>
  );
}

const INDEKS_BARS = [34, 58, 82, 106, 130] as const;

/** Pembina pesantren: lima batang yang naik bertahap, pesantren yang membaik selangkah demi selangkah. */
function IndeksVisual() {
  return (
    <svg viewBox="0 0 320 220" className={styles.visualSvg} aria-hidden="true" focusable="false">
      <path d="M48 192 H272" className={styles.visualBase} />
      {INDEKS_BARS.map((height, index) => (
        <rect
          key={height}
          x={62 + index * 42}
          y={192 - height}
          width="26"
          height={height}
          rx="6"
          className={index === INDEKS_BARS.length - 1 ? styles.indeksBarTop : styles.indeksBar}
          style={cssVars({ "--i": index })}
        />
      ))}
      <path d="M75 150 L117 126 L159 102 L201 78 L243 54" pathLength={1} className={styles.indeksLine} />
      <path d={octagramPath(243, 30, 11)} className={styles.indeksStar} />
    </svg>
  );
}

export function SatgasVisual({ kind }: { kind: SatgasVisualKind }) {
  if (kind === "guard") return <GuardVisual />;
  if (kind === "lapor") return <LaporVisual />;
  return <IndeksVisual />;
}
