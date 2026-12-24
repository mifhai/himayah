import Image from "next/image";
import type { CSSProperties } from "react";
import { IMAGE_ALT, IMAGE_DIMENSIONS, IMAGES } from "@/lib/constants/images";
import { cn } from "@/lib/utils";

/**
 * Ukuran viewBox logo HIMAYAH (`IMAGE_DIMENSIONS.logoHimayah`). Lambangnya menempati lebar 500 dari kiri,
 * setinggi logo.
 */
const { width: LOGO_WIDTH, height: LOGO_HEIGHT } = IMAGE_DIMENSIONS.logoHimayah;
const EMBLEM_WIDTH = 500;

/** Tulisan logo diambil dari berkas logo HIMAYAH sebagai topeng, jadi bentuk hurufnya sama persis dengan logonya. */
const WORD_MASK = `url(${IMAGES.logoHimayahVector}) right center / auto 100% no-repeat`;
const WORD_STYLE: CSSProperties = { WebkitMask: WORD_MASK, mask: WORD_MASK };

/**
 * Logo HIMAYAH dari `public/images`, tanpa diubah. Tingginya 2,5rem kecuali diatur lewat `className`.
 * - `color`: berkas logo HIMAYAH apa adanya, untuk latar terang.
 * - `reversed`: untuk latar gelap. Lambangnya tetap berwarna (`logo-only.svg`), tulisannya krem.
 *
 * Gayanya sengaja kelas Tailwind, bukan modul CSS: modul CSS yang dipakai bersama membuat Next menggabungkan CSS
 * halaman depan, halaman masuk, dan halaman pelapor, sehingga ketiganya saling memuat huruf yang tidak dipakai.
 */
export function LandingLogo({
  tone,
  className,
  eager = false,
  decorative = false,
}: {
  tone: "color" | "reversed";
  className?: string;
  /** Logo di atas lipatan: dimuat segera, tidak ditunda */
  eager?: boolean;
  /** Namanya sudah diberikan induknya, mis. tautan berlabel */
  decorative?: boolean;
}) {
  const loading = eager ? "eager" : undefined;

  return (
    <span
      className={cn("relative inline-block h-10 flex-none", className)}
      style={{ aspectRatio: `${LOGO_WIDTH} / ${LOGO_HEIGHT}` }}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": IMAGE_ALT.logoHimayah })}
    >
      {tone === "color" ? (
        <Image
          src={IMAGES.logoHimayahVector}
          alt=""
          width={LOGO_WIDTH}
          height={LOGO_HEIGHT}
          unoptimized
          loading={loading}
          className="absolute inset-0 size-full"
        />
      ) : (
        <span className="absolute inset-0 flex size-full">
          <Image
            src={IMAGES.logoOnlyVector}
            alt=""
            width={EMBLEM_WIDTH}
            height={LOGO_HEIGHT}
            unoptimized
            loading={loading}
            className="h-full w-auto"
          />
          <span className="flex-1 bg-landing-on-deep" style={WORD_STYLE} />
        </span>
      )}
    </span>
  );
}
