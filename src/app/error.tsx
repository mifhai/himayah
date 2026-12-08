"use client";

import { PageError } from "@/components/layout/page-status";

export default function RootError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <PageError error={error} retry={retry} />
    </main>
  );
}
