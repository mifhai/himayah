"use client";

import Image from "next/image";
import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";
import { useHalamanDepan } from "./halaman-depan-root";
import type { ViewId } from "./payung/views";

/**
 * Gambar diam dari adegan payung, dipotret dari adegan yang sama. Tampil hanya bila peramban tidak mendukung WebGL2
 * atau JavaScript dimatikan; selain itu gambarnya tidak ikut diunduh.
 */
export function PayungStill({ view }: { view: ViewId }) {
  const { sceneFailed } = useHalamanDepan();
  const image = (
    <Image
      src={withBasePath(`/images/halaman-depan/payung-${view}-v1.webp`)}
      alt=""
      width={900}
      height={900}
      unoptimized
      loading={view === "pembuka" ? "eager" : "lazy"}
      className={cn(styles.still, view === "bersama" && styles.stillFull)}
    />
  );
  return sceneFailed ? image : <noscript>{image}</noscript>;
}
