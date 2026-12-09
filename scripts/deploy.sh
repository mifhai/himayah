#!/usr/bin/env bash
# Deploy HIMAYAH di Ubuntu VM (Next.js + PM2, port 3002, path /himayah)
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

echo "==> Working directory: $APP_DIR"

# basePath dibaca dari env saat build dan saat start. Tanpa nilai ini aplikasi jalan di akar,
# padahal nginx meneruskan /himayah/... apa adanya, jadi semua halaman 404.
if ! grep -qsE "^NEXT_PUBLIC_BASE_PATH=[\"']?/" .env.production .env.local .env; then
  echo "ERROR: NEXT_PUBLIC_BASE_PATH belum diisi."
  echo "       Jalankan: echo 'NEXT_PUBLIC_BASE_PATH=/himayah' >> .env.production"
  exit 1
fi

mkdir -p logs

if command -v git >/dev/null 2>&1 && [[ -d .git ]]; then
  echo "==> git pull"
  git pull --ff-only
fi

echo "==> Install dependencies"
if [[ -f package-lock.json ]]; then
  npm ci
else
  npm install
fi

echo "==> Build"
npm run build

BASE_PATH="$(node -p "require('./.next/routes-manifest.json').basePath")"
if [[ -z "$BASE_PATH" ]]; then
  echo "ERROR: hasil build tanpa basePath. Periksa NEXT_PUBLIC_BASE_PATH di file env (.env.local menimpa .env.production)."
  exit 1
fi
echo "==> basePath: $BASE_PATH"

if ! command -v pm2 >/dev/null 2>&1; then
  echo "ERROR: pm2 belum terpasang. Jalankan: npm i -g pm2"
  exit 1
fi

if pm2 describe himayah >/dev/null 2>&1; then
  echo "==> Reload PM2"
  pm2 reload ecosystem.config.cjs --update-env
else
  echo "==> Start PM2"
  pm2 start ecosystem.config.cjs
fi

pm2 save
echo "==> Done"
pm2 status himayah
