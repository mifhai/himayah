"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

/** CKEditor berukuran besar dan butuh browser, jadi baru dimuat saat dipakai. */
export const RichTextEditor = dynamic(
  () =>
    import("@/components/form/rich-text-editor-core").then(
      (module) => module.RichTextEditorCore
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-60 w-full rounded-md" />,
  }
);
