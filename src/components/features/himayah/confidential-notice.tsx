import Link from "next/link";
import { LinkIcon, LockIcon } from "@/components/icons";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

/**
 * Peringatan sebelum data rahasia dibuka (PRD bagian 8, aturan 4; juknis Bab VIII D2 dan D6).
 */
export function ConfidentialNotice({ className }: { className?: string }) {
  return (
    <Alert
      tone="severe"
      icon={LockIcon}
      className={className}
      title="Data rahasia"
      description="Setiap pembukaan tercatat di Jejak Akses dan bisa diperiksa Kankemenag tanpa melihat isinya. Membuka atau membocorkan data di luar kewenangan adalah pelanggaran berat (juknis Bab VIII D6)."
    />
  );
}

/**
 * Bukti yang ditautkan dari modul lain, bukan diunggah ulang (PRD bagian 5, akuntabilitas; IX-2).
 */
export function EvidenceSource({
  modul,
  teks,
  href,
  className,
}: {
  modul: string;
  teks: string;
  href?: string;
  className?: string;
}) {
  return (
    <p className={cn("text-xs text-muted-foreground", className)}>
      <LinkIcon size={12} className="mr-1 inline-block align-[-1px] text-primary-600" />
      <span className="font-medium text-foreground">{modul}</span> · {teks}
      {href ? (
        <>
          {" "}
          <Link href={href} className="font-medium text-primary-700 underline-offset-4 hover:underline">
            Lihat bukti
          </Link>
        </>
      ) : null}
    </p>
  );
}

/** Rujukan juknis kecil di bawah judul atau keterangan, mis. "Juknis Tabel 5.2". */
export function JuknisRef({ children }: { children: React.ReactNode }) {
  return <span className="whitespace-nowrap text-xs text-muted-foreground">Juknis {children}</span>;
}
