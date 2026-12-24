/** Rujukan juknis kecil di bawah judul atau keterangan, mis. "Juknis Tabel 5.2". */
export function JuknisRef({ children }: { children: React.ReactNode }) {
  return <span className="whitespace-nowrap text-xs text-muted-foreground">Juknis {children}</span>;
}
