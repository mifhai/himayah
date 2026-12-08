import type { Metadata } from "next";
import { PageNotFound } from "@/components/layout/page-status";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
};

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <PageNotFound />
    </main>
  );
}
