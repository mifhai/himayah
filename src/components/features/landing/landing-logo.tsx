import Image from "next/image";
import type { CSSProperties } from "react";
import { IMAGE_ALT, IMAGE_DIMENSIONS, IMAGES } from "@/lib/constants/images";
import { cn } from "@/lib/utils";
import styles from "./landing.module.css";

/**
 * Ukuran viewBox logo HIMAYAH (`IMAGE_DIMENSIONS.logoHimayah`). Lambangnya menempati lebar 500 dari kiri,
 * setinggi logo. Rasio logo juga ada di `.logo` (landing.module.css).
 */
const { width: LOGO_WIDTH, height: LOGO_HEIGHT } = IMAGE_DIMENSIONS.logoHimayah;
const EMBLEM_WIDTH = 500;

/** Tulisan logo diambil dari berkas logo HIMAYAH sebagai topeng, jadi bentuk hurufnya sama persis dengan logonya. */
const WORD_MASK: CSSProperties = {
  WebkitMaskImage: `url(${IMAGES.logoHimayahVector})`,
  maskImage: `url(${IMAGES.logoHimayahVector})`,
};

/**
 * Logo HIMAYAH dari `public/images`, tanpa diubah.
 * - `color`: berkas logo HIMAYAH apa adanya, untuk latar terang.
 * - `reversed`: untuk latar gelap. Lambangnya tetap berwarna (`logo-only.svg`), tulisannya krem.
 * - `header`: keduanya, dan kepala halaman memilih sesuai latarnya (lihat aturan `.brand` di CSS).
 */
export function LandingLogo({
  tone,
  className,
  eager = false,
  decorative = false,
}: {
  tone: "color" | "reversed" | "header";
  className?: string;
  /** Logo di atas lipatan: dimuat segera, tidak ditunda */
  eager?: boolean;
  /** Namanya sudah diberikan induknya, mis. tautan berlabel */
  decorative?: boolean;
}) {
  const loading = eager ? "eager" : undefined;

  return (
    <span
      className={cn(styles.logo, className)}
      data-tone={tone}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": IMAGE_ALT.logoHimayah })}
    >
      {tone !== "reversed" ? (
        <Image
          src={IMAGES.logoHimayahVector}
          alt=""
          width={LOGO_WIDTH}
          height={LOGO_HEIGHT}
          unoptimized
          loading={loading}
          className={styles.logoColor}
        />
      ) : null}
      {tone !== "color" ? (
        <span className={styles.logoReversed}>
          <Image
            src={IMAGES.logoOnlyVector}
            alt=""
            width={EMBLEM_WIDTH}
            height={LOGO_HEIGHT}
            unoptimized
            loading={loading}
            className={styles.logoEmblem}
          />
          <span className={styles.logoWord} style={WORD_MASK} />
        </span>
      ) : null}
    </span>
  );
}
