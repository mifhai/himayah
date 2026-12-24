/** Nomor kasus di tengah kalimat tidak terpenggal di tanda hubungnya ("K-" di ujung baris, "M4TX" di baris berikutnya). */
export function TeksBernomor({ children }: { children: string }) {
  return children.split(/(K-[0-9A-Z]{4})/).map((bagian, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {bagian}
      </span>
    ) : (
      bagian
    )
  );
}
