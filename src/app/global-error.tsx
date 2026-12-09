"use client";

/** Galat di root layout. Gaya global tidak ikut termuat, jadi tampilannya ditulis langsung. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 16,
          boxSizing: "border-box",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
        }}
      >
        <main>
          <h1 style={{ margin: "0 0 8px", fontSize: 20 }}>Terjadi kesalahan</h1>
          <p style={{ margin: "0 0 16px" }}>HIMAYAH gagal dimuat. Coba lagi beberapa saat.</p>
          <button type="button" onClick={() => retry()}>
            Coba lagi
          </button>
        </main>
      </body>
    </html>
  );
}
