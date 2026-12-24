import type { TahapStatus } from "@/lib/himayah/kasus";
import { cn } from "@/lib/utils";

/** Lima lengkung kecil tepi payung: sudah sampai tahap mana sebuah kasus. Nama tahapnya ditulis di sampingnya. */
export function TahapMini({ tahap, className }: { tahap: readonly TahapStatus[]; className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex gap-px", className)}>
      {tahap.map((item) => (
        <span
          key={item.id}
          className={cn(
            "h-2.5 w-4 rounded-b-[50%_100%]",
            item.state === "selesai" && "bg-payung-hijau",
            item.state === "menunggu" && "bg-border",
            item.state === "berjalan" && (item.overdue ? "bg-payung-koral" : "bg-payung-emas")
          )}
        />
      ))}
    </span>
  );
}
