import type { ComponentType, ReactNode, SVGProps } from "react";
import { cn } from "@/lib/utils";

export type IconVariant = "twotone" | "stroke" | "duotone" | "bulk";

export interface IconProps extends SVGProps<SVGSVGElement> {
  /** Lebar dan tinggi ikon */
  size?: number | string;
  /** Gaya ikon */
  variant?: IconVariant;
  /** Label untuk pembaca layar. Tanpa ini ikon dianggap dekorasi */
  title?: string;
  /** Warna nada kedua, default mengikuti warna teks */
  secondaryColor?: string;
  /** Kekuatan nada kedua, 0 sampai 1 */
  secondaryOpacity?: number;
}

export type IconComponent = ComponentType<IconProps>;

export interface IconShape {
  /** Kontur utama. Digaris, dan diisi pada gaya duotone dan bulk */
  body?: ReactNode;
  /** Bidang isian bila kontur utama terbuka */
  fill?: ReactNode;
  /** Garis yang selalu bernada penuh */
  line?: ReactNode;
  /** Rincian. Bernada kedua pada gaya twotone */
  detail?: ReactNode;
  /** Kontur ikut bernada kedua, supaya rincian menjadi fokus */
  softBody?: boolean;
}

/** Ikon kecil memakai garis lebih tebal dan nada kedua lebih kuat agar terbaca. */
function opticalTone(size: number | string) {
  const pixels = Number(size);
  if (pixels <= 16) return { strokeWidth: 2, secondaryOpacity: 0.6 };
  if (pixels <= 20) return { strokeWidth: 1.75, secondaryOpacity: 0.5 };
  return { strokeWidth: 1.5, secondaryOpacity: 0.4 };
}

/**
 * Membuat komponen ikon dari satu gambar berlapis, sehingga semua gaya
 * memakai bentuk yang sama. Warna mengikuti warna teks induknya.
 */
export function createIcon(name: string, shape: IconShape): IconComponent {
  const { body, fill = body, line, detail, softBody = false } = shape;

  function Icon({
    size = 24,
    variant = "twotone",
    title,
    secondaryColor = "currentColor",
    secondaryOpacity = opticalTone(size).secondaryOpacity,
    strokeWidth = opticalTone(size).strokeWidth,
    className,
    ...props
  }: IconProps) {
    const softTone = { stroke: secondaryColor, opacity: secondaryOpacity };
    const isTwotone = variant === "twotone";
    const isFilled = variant === "duotone" || variant === "bulk";

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("shrink-0", className)}
        role={title ? "img" : undefined}
        aria-hidden={title ? undefined : true}
        {...props}
      >
        {title ? <title>{title}</title> : null}
        {isFilled && fill ? (
          <g fill={secondaryColor} stroke="none" opacity={secondaryOpacity}>
            {fill}
          </g>
        ) : null}
        {variant !== "bulk" && body ? (
          <g {...(isTwotone && softBody ? softTone : undefined)}>{body}</g>
        ) : null}
        {line}
        {detail ? <g {...(isTwotone ? softTone : undefined)}>{detail}</g> : null}
      </svg>
    );
  }

  Icon.displayName = name;
  return Icon;
}
