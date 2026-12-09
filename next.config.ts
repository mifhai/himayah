import type { NextConfig } from "next";
import path from "path";

const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

const nextConfig: NextConfig = {
  // Di server aplikasi ini disajikan nginx di /himayah, berbagi domain dengan portal pesantren. Nilainya dari
  // `.env.production`, dibaca saat build dan saat start; di lokal kosong, jadi tetap di akar. Rumusnya sama dengan
  // `src/lib/base-path.ts`.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH?.trim() ?? "",
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    // Berkas di public tidak di-hash, jadi di-cache seminggu lalu divalidasi ulang.
    const assets = ["/geo-indonesia-province.json", "/images/:path*"].map((source) => ({
      source,
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=604800, stale-while-revalidate=86400",
        },
      ],
    }));
    return [{ source: "/:path*", headers: SECURITY_HEADERS }, ...assets];
  },
  turbopack: {
    root: path.join(__dirname),
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.pravatar.cc", pathname: "/**" },
      { protocol: "https", hostname: "picsum.photos", pathname: "/**" },
    ],
  },
};

export default nextConfig;
