<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Komponen

Sebelum membuat atau mengubah komponen, baca `src/components/ui/README.md` dan cek katalog di `/ui-kit`.

## Alamat

Di server aplikasi ini berjalan di bawah `/himayah` (`basePath`). Alamat berkas di `public/` (gambar, `fetch`, `url()` CSS) ditulis lewat `withBasePath` (`src/lib/base-path.ts`) atau `IMAGES`; tautan antarhalaman lewat `next/link` atau router, bukan `<a href="/...">`.
