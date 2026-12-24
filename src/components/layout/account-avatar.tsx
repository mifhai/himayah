import Image from "next/image";
import { isSessionFile } from "@/lib/session-file";
import { cn } from "@/lib/utils";

/**
 * Foto akun, atau inisial nama bila tidak ada foto. Kontrak belum punya foto akun (irisan 50), dan
 * `next/image` dengan `src` kosong melempar galat.
 */
export function AccountAvatar({
  avatar,
  initials,
  size,
}: {
  avatar: string;
  initials: string;
  size: 40 | 64;
}) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary font-semibold text-primary-foreground",
        size === 40 ? "h-10 w-10 text-sm" : "h-16 w-16 text-lg"
      )}
    >
      {avatar ? (
        <Image src={avatar} alt="" fill sizes={`${size}px`} className="object-cover" unoptimized={isSessionFile(avatar)} />
      ) : (
        <span aria-hidden>{initials}</span>
      )}
    </span>
  );
}
