import { formatNumber, formatPercent } from "@/lib/formatters";
import type { ChartDataPoint } from "@/types/chart";

/**
 * Padanan grafik bagi pembaca layar (AB-6): angka yang sama sebagai tabel, tersembunyi di layar.
 * Grafiknya sendiri terbaca sebagai satu gambar berlabel tanpa nilai. `percent` menambah kolom
 * persentase, untuk grafik bagian dari keseluruhan seperti donat.
 */
export function ChartDataTable({
  caption,
  data,
  percent = false,
}: {
  caption: string;
  data: ChartDataPoint[];
  percent?: boolean;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Kategori</th>
          <th scope="col">Jumlah</th>
          {percent ? <th scope="col">Persentase</th> : null}
        </tr>
      </thead>
      <tbody>
        {data.map((item, index) => (
          <tr key={`${item.name}-${index}`}>
            <th scope="row">{item.name}</th>
            <td>{formatNumber(item.value)}</td>
            {percent ? <td>{formatPercent(total > 0 ? (item.value / total) * 100 : 0)}</td> : null}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
