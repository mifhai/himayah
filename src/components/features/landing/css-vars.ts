import type { CSSProperties } from "react";

/** Lebar isi landing page, sama di semua bagian. */
export const LANDING_CONTAINER = "mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12";

/** Variabel CSS lewat `style`, mis. urutan untuk jeda animasi bertingkat. */
export function cssVars(vars: Record<`--${string}`, string | number>): CSSProperties {
  return vars as CSSProperties;
}
