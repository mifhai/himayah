"use client";

import Link from "next/link";
import { ArrowLeftIcon, ConstructionIcon } from "@/components/icons";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

/** Halaman modul yang belum tersedia, dengan tombol kembali ke Dasbor. */
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="w-full max-w-md">
          <EmptyState
            icon={ConstructionIcon}
            title="Segera Hadir"
            className="p-10"
            action={
              <Button asChild>
                <Link href="/dashboard">
                  <ArrowLeftIcon size={16} />
                  Kembali ke Dasbor
                </Link>
              </Button>
            }
          >
            Modul ini sedang dalam pengembangan dan akan tersedia pada fase
            berikutnya.
          </EmptyState>
        </Card>
      </div>
    </>
  );
}
