const CORNERS = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
] as const;

/**
 * Pola geometris Islam yang halus: bintang segi delapan bersambung, dengan belah ketupat kecil di
 * tiap sudut ubin. Warnanya mengikuti `color`, kekuatannya diatur lewat `opacity` pemakainya.
 */
export function StarLattice({ id, className, cell = 96 }: { id: string; className?: string; cell?: number }) {
  const c = cell / 2;
  const tip = cell * 0.354;
  const corner = Math.round(tip * 0.7071 * 100) / 100;
  const diamond = cell * 0.1;

  return (
    <svg aria-hidden="true" focusable="false" className={className} width="100%" height="100%">
      <defs>
        <pattern id={id} width={cell} height={cell} patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d={`M${c} ${c - tip} L${c + tip} ${c} L${c} ${c + tip} L${c - tip} ${c} Z`} />
            <path d={`M${c - corner} ${c - corner} H${c + corner} V${c + corner} H${c - corner} Z`} />
            <path d={`M${c} 0 V${c - tip} M${c + tip} ${c} H${cell} M${c} ${c + tip} V${cell} M0 ${c} H${c - tip}`} />
            <circle cx={c} cy={c} r={cell * 0.09} />
            {CORNERS.map(([column, row]) => {
              const x = column * cell;
              const y = row * cell;
              return (
                <path
                  key={`${column}-${row}`}
                  d={`M${x} ${y - diamond} L${x + diamond} ${y} L${x} ${y + diamond} L${x - diamond} ${y} Z`}
                />
              );
            })}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
