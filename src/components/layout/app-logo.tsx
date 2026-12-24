import Image from "next/image";
import type { CSSProperties } from "react";
import { IMAGE_ALT, IMAGE_DIMENSIONS, IMAGES } from "@/lib/constants/images";
import { cn } from "@/lib/utils";

/**
 * Ukuran viewBox logo HIMAYAH (`IMAGE_DIMENSIONS.logoHimayah`). Lambangnya menempati lebar 500 dari kiri, setinggi logo.
 */
const { width: LOGO_WIDTH, height: LOGO_HEIGHT } = IMAGE_DIMENSIONS.logoHimayah;
const EMBLEM_WIDTH = 500;

/** Tulisan logo diambil dari berkas logo HIMAYAH sebagai topeng, jadi bentuk hurufnya sama persis dengan logonya. */
const WORD_MASK = `url(${IMAGES.logoHimayahVector}) right center / auto 100% no-repeat`;
const WORD_STYLE: CSSProperties = { WebkitMask: WORD_MASK, mask: WORD_MASK };

export interface AppLogoProps {
  /**
   * `color`: berkas logo apa adanya, untuk latar terang. `reversed`: untuk latar gelap, lambangnya tetap berwarna dan
   * tulisannya krem. `auto`: mengikuti tema.
   */
  tone?: "auto" | "color" | "reversed";
  /** Lambangnya saja, tanpa tulisan */
  mark?: boolean;
  className?: string;
  /** Logo di atas lipatan: dimuat segera, tidak ditunda */
  eager?: boolean;
  /** Namanya sudah diberikan induknya, mis. tautan berlabel */
  decorative?: boolean;
}

/**
 * Logo HIMAYAH dari `public/images`, tanpa diubah, di semua halaman. Tingginya 2,5rem kecuali diatur lewat
 * `className`. Gayanya sengaja kelas Tailwind, bukan modul CSS, supaya CSS antarhalaman tidak saling terbawa.
 */
export function AppLogo({ tone = "auto", mark = false, className, eager = false, decorative = false }: AppLogoProps) {
  if (tone === "auto") {
    const rest = { mark, eager, decorative };
    return (
      <>
        <AppLogo tone="color" {...rest} className={cn(className, "dark:hidden")} />
        <AppLogo tone="reversed" {...rest} className={cn(className, "hidden dark:inline-block")} />
      </>
    );
  }

  const loading = eager ? "eager" : undefined;
  const name = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": mark ? IMAGE_ALT.logoOnly : IMAGE_ALT.logoHimayah };
  const emblem = (
    <Image src={IMAGES.logoOnlyVector} alt="" width={EMBLEM_WIDTH} height={LOGO_HEIGHT} unoptimized loading={loading} className="h-full w-auto" />
  );

  if (mark) {
    return (
      <span className={cn("inline-block h-10 flex-none", className)} style={{ aspectRatio: `${EMBLEM_WIDTH} / ${LOGO_HEIGHT}` }} {...name}>
        {emblem}
      </span>
    );
  }

  return (
    <span className={cn("relative inline-block h-10 flex-none", className)} style={{ aspectRatio: `${LOGO_WIDTH} / ${LOGO_HEIGHT}` }} {...name}>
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
          {emblem}
          <span className="flex-1 bg-depan-krem" style={WORD_STYLE} />
        </span>
      )}
    </span>
  );
}
