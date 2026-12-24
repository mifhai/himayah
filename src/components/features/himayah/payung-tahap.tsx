import { PayungWaktu, type PayungNada, type PayungWaktuProps } from "@/components/ui/payung-waktu";
import { bagianTersisa, type TahapStatus } from "@/lib/himayah/kasus";

export function nadaTahap(tahap: TahapStatus | undefined): PayungNada {
  if (!tahap || tahap.state === "menunggu") return "kosong";
  if (tahap.state === "selesai") return "selesai";
  if (tahap.overdue) return "lewat";
  return tahap.dueSoon ? "segera" : "tenang";
}

/** Payung penunjuk waktu satu tahap kasus. Sisa waktunya ditulis juga di sampingnya (`teksTenggat`). */
export function PayungTahap({ tahap, ...props }: { tahap: TahapStatus | undefined } & Omit<PayungWaktuProps, "nada" | "sisa">) {
  const nada = nadaTahap(tahap);
  const sisa = tahap && (nada === "tenang" || nada === "segera") ? bagianTersisa(tahap) : 1;
  return <PayungWaktu nada={nada} sisa={sisa} {...props} />;
}
