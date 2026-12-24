import type { Metadata } from "next";
import Link from "next/link";
import { AppLogo } from "@/components/layout/app-logo";
import { HelpBar } from "@/components/layout/help-bar";
import { Button } from "@/components/ui/button";
import { KONTAK } from "@/lib/himayah/kontak";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
};

/** Alamat yang salah. Pengunjungnya bisa siapa saja, termasuk anak yang mencari pertolongan, jadi nomornya tetap ada. */
export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col bg-depan-hujan text-depan-tinta">
      <header className="px-5 pt-6 sm:px-10 sm:pt-9">
        <Link href="/" aria-label="HIMAYAH, ke halaman depan" className="inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring">
          <AppLogo eager decorative />
        </Link>
      </header>
      <main className="flex max-w-4xl flex-1 flex-col justify-center px-5 pt-10 pb-36 sm:px-10">
        <h1 className="judul text-6xl leading-[0.95] sm:text-8xl">Halaman ini tidak ada.</h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-pretty text-depan-tinta-lembut">
          Alamatnya mungkin salah, atau halamannya sudah dipindahkan. Kalau kamu mencari pertolongan, nomornya ada di bawah.
        </p>
        <div className="mt-8">
          <Button asChild size="xl">
            <Link href="/">Ke halaman depan</Link>
          </Button>
        </div>
      </main>
      <HelpBar contacts={KONTAK} />
    </div>
  );
}
