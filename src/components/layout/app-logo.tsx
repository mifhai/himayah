import Image from "next/image";
import {
  IMAGE_ALT,
  IMAGE_DIMENSIONS,
  IMAGES,
} from "@/lib/constants/images";
import { cn } from "@/lib/utils";

const { width, height } = IMAGE_DIMENSIONS.logoHimayah;
const logoOnlyDimensions = IMAGE_DIMENSIONS.logoOnly;

export type AppLogoVariant = "full" | "sidebar" | "header" | "icon";

/**
 * Logo HIMAYAH di kerangka dashboard: berkas yang sama dengan landing page, dibuat putih di mode gelap.
 * Variants:
 * - full: largest, standalone pages
 * - sidebar: expanded sidebar (full logo)
 * - header: compact header bar
 * - icon: collapsed sidebar (logo-only mark)
 */
export function AppLogo({
  variant = "sidebar",
  className,
  priority = false,
}: {
  variant?: AppLogoVariant;
  className?: string;
  priority?: boolean;
}) {
  if (variant === "icon") {
    return (
      <div className={cn("flex w-full justify-center", className)}>
        <Image
          src={IMAGES.logoOnly}
          alt={IMAGE_ALT.logoOnly}
          width={logoOnlyDimensions.width}
          height={logoOnlyDimensions.height}
          sizes="auto"
          priority={priority}
          className="h-10 w-10 object-contain object-center dark:brightness-0 dark:invert"
        />
      </div>
    );
  }

  const sizeClass = {
    full: "h-16 w-auto",
    sidebar: "h-13 w-auto max-w-[200px]",
    header: "h-9 w-auto max-w-[160px]",
  }[variant];

  return (
    <div className={cn("flex w-full justify-center", className)}>
      <Image
        src={IMAGES.logoHimayahVector}
        alt={IMAGE_ALT.logoHimayah}
        width={width}
        height={height}
        unoptimized
        priority={priority}
        className={cn("object-contain object-center dark:brightness-0 dark:invert", sizeClass)}
      />
    </div>
  );
}
