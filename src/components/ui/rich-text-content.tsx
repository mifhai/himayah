"use client";

import { useMemo, useSyncExternalStore } from "react";
import DOMPurify from "dompurify";
import { cn } from "@/lib/utils";
import "@/components/ui/rich-text-content.css";

/** Hanya tag dan atribut yang bisa dihasilkan editor yang diloloskan. */
const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    "a",
    "blockquote",
    "br",
    "figure",
    "h2",
    "h3",
    "i",
    "li",
    "ol",
    "p",
    "strong",
    "table",
    "tbody",
    "td",
    "th",
    "thead",
    "tr",
    "u",
    "ul",
  ],
  ALLOWED_ATTR: ["colspan", "href", "rowspan"],
};

const subscribeNever = () => () => undefined;

interface RichTextContentProps {
  html: string;
  className?: string;
}

/**
 * Menampilkan HTML dari `RichTextField`. DOMPurify hanya bekerja di browser dan
 * di server mengembalikan teks apa adanya, jadi isi baru dirender di klien.
 */
export function RichTextContent({ html, className }: RichTextContentProps) {
  const isClient = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );
  const safeHtml = useMemo(
    () => (isClient ? DOMPurify.sanitize(html, SANITIZE_CONFIG) : ""),
    [html, isClient]
  );

  return (
    <div
      className={cn("rich-text-content", className)}
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}
