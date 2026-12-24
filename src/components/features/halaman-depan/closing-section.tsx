import { HoverPrefetchLink } from "@/components/ui/hover-prefetch-link";
import { KONTAK } from "@/lib/himayah/kontak";
import { LAPORAN_DITERIMA_PETUGAS } from "@/lib/himayah/pelapor";
import { cn } from "@/lib/utils";
import styles from "./halaman-depan.module.css";
import { PENUTUP } from "./isi";
import { Window } from "./window";

export function ClosingSection() {
  return (
    <section id="bantuan" aria-labelledby="bantuan-judul" className={cn(styles.section, styles.reda)}>
      <Window view="bersama" className={styles.windowTall} />
      <div className={cn(styles.sheet, styles.closing)} data-cover="always">
        <div className={styles.closingHead}>
          <h2 id="bantuan-judul" className={styles.heading}>
            {PENUTUP.title}
          </h2>
          <p className={styles.lead}>{PENUTUP.lead}</p>
        </div>
        <ul className={styles.numbers} data-numbers="">
          {KONTAK.map((contact) => (
            <li key={contact.id}>
              <a
                href={contact.href}
                className={styles.number}
                {...(contact.whatsapp ? { target: "_blank", rel: "noopener noreferrer" } : null)}
              >
                <span className={styles.numberValue} data-long={contact.whatsapp ? "" : undefined}>
                  {contact.number}
                </span>{" "}
                <span className={styles.numberName}>{contact.name}</span>{" "}
                <span className={styles.numberWhen}>{contact.when}</span>
              </a>
            </li>
          ))}
        </ul>
        {LAPORAN_DITERIMA_PETUGAS ? (
          <p className={styles.trial}>
            Laporan juga bisa dikirim lewat HIMAYAH, tanpa nama pun boleh.{" "}
            <HoverPrefetchLink href="/lapor">Laporkan</HoverPrefetchLink> atau{" "}
            <HoverPrefetchLink href="/lacak">cek laporan</HoverPrefetchLink>.
          </p>
        ) : (
          <p className={styles.trial}>
            Formulir lapor di situs ini masih percobaan. Laporan yang dikirim di sana belum dibaca petugas.{" "}
            <HoverPrefetchLink href="/lapor">Lihat formulir percobaan</HoverPrefetchLink>
          </p>
        )}
      </div>
    </section>
  );
}
