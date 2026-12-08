import { Fragment } from "react";
import { cn } from "@/lib/utils";
import { cssVars } from "./css-vars";
import styles from "./landing.module.css";

export interface TextPart {
  text: string;
  /** Dicetak miring dengan warna aksen */
  emphasis?: boolean;
  /** Mulai di baris baru pada layar lebar */
  breakBefore?: boolean;
}

/**
 * Judul yang muncul kata demi kata. `intro` diputar sekali saat halaman dibuka; `reveal` diputar
 * saat induknya (`revealWords` dengan `data-reveal`) masuk layar. Pembaca layar membaca salinan utuhnya.
 */
export function SplitWords({ parts, mode = "reveal" }: { parts: readonly TextPart[]; mode?: "intro" | "reveal" }) {
  const words = parts.flatMap((part) =>
    part.text.split(" ").map((word, index) => ({
      word,
      emphasis: part.emphasis ?? false,
      breakBefore: index === 0 && (part.breakBefore ?? false),
    }))
  );

  return (
    <>
      <span className="sr-only">{parts.map((part) => part.text).join(" ")}</span>
      <span aria-hidden="true">
        {words.map((item, index) => (
          <Fragment key={`${index}-${item.word}`}>
            {item.breakBefore ? <br className="hidden lg:inline" /> : null}
            <span className={styles.word}>
              <span
                className={cn(styles.wordInner, mode === "intro" && styles.introWord, item.emphasis && styles.emphasis)}
                style={cssVars({ "--w": index })}
              >
                {item.word}
              </span>
            </span>
            {index < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </>
  );
}
