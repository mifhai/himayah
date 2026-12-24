import { ChartDataTable } from "@/components/charts/chart-data-table";
import { formatNumber } from "@/lib/formatters";
import type { ChartDataPoint } from "@/types/chart";
import { cn } from "@/lib/utils";

interface BarChartProps {
  data: ChartDataPoint[];
  horizontal?: boolean;
  /** Nama grafik bagi pembaca layar; tabel padanannya memakai nama yang sama */
  ariaLabel: string;
}

/** Warna batang: satu ukuran satu warna, kecuali datanya menyatakan keadaan lewat `tone`. */
const TONE: Partial<Record<NonNullable<ChartDataPoint["tone"]>, string>> = {
  warning: "bg-payung-emas",
  severe: "bg-severe",
  danger: "bg-payung-koral",
  critical: "bg-danger",
  done: "bg-done",
  neutral: "bg-input",
};

/** Periode yang belum selesai digambar bergaris, supaya batang pendeknya tidak terbaca sebagai penurunan. */
const PARTIAL = "bg-primary-100 bg-[repeating-linear-gradient(135deg,var(--primary)_0_3px,transparent_3px_7px)]";

const fill = (item: ChartDataPoint) => (item.partial ? PARTIAL : ((item.tone && TONE[item.tone]) ?? "bg-primary"));

/**
 * Grafik batang untuk daftar pendek. Nilainya ditulis di ujung tiap batang, jadi tidak perlu sumbu angka, dan tabel
 * padanannya terbaca pembaca layar. Digambar dengan HTML biasa supaya halamannya tidak memuat pustaka grafik.
 */
export function BarChart({ data, horizontal = false, ariaLabel }: BarChartProps) {
  const max = Math.max(1, ...data.map((item) => item.value));

  return (
    <figure className="flex flex-1 flex-col">
      {horizontal ? (
        <div aria-hidden className="grid grid-cols-[max-content_minmax(0,1fr)] items-stretch gap-x-4 text-sm">
          {data.map((item) => (
            <div key={item.name} className="group contents">
              <span className="flex max-w-40 items-center text-pretty">{item.name}</span>
              <span className="flex items-center gap-2.5 border-l border-input py-2">
                <span
                  className={cn("h-6 min-w-1 rounded-r-[4px] transition-opacity group-hover:opacity-80", fill(item))}
                  style={{ width: `calc((100% - 3rem) * ${item.value / max})` }}
                />
                <span className="font-semibold">{formatNumber(item.value)}</span>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div aria-hidden className="flex flex-1 text-sm">
          {data.map((item) => (
            <div key={item.name} className="group flex min-w-0 flex-1 flex-col">
              {/* Sisa tinggi dan tinggi batang berbagi ruang menurut angkanya, jadi grafiknya bisa mengisi kartu setinggi apa pun. */}
              <span className="flex min-h-52 flex-1 flex-col items-center border-b border-input">
                <span className="basis-0" style={{ flexGrow: max - item.value }} />
                <span className="mb-1.5 font-semibold">{formatNumber(item.value)}</span>
                <span
                  className={cn("w-6 basis-0 rounded-t-[4px] transition-opacity group-hover:opacity-80", fill(item))}
                  style={{ flexGrow: item.value }}
                />
              </span>
              <span className="mt-2 flex justify-center text-xs leading-snug whitespace-nowrap text-muted-foreground">{item.name}</span>
            </div>
          ))}
        </div>
      )}
      <ChartDataTable caption={ariaLabel} data={data} />
    </figure>
  );
}
