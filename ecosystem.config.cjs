/**
 * PM2 config — HIMAYAH (Next.js)
 *
 * Jalan berdampingan dengan portal-pesantren (:3000, path /) dan rumahkitab (:3001, path /rumahkitab).
 * App ini di :3002, diproxy nginx ke /himayah.
 *
 * Setup (Ubuntu), di /var/www/himayah:
 *   npm i -g pm2
 *   echo "NEXT_PUBLIC_BASE_PATH=/himayah" > .env.production   # wajib, dibaca saat build dan start
 *   npm ci && npm run build
 *   pm2 start ecosystem.config.cjs
 *   pm2 save && pm2 startup
 *
 * Update:
 *   npm run deploy
 *   # atau: pm2 reload ecosystem.config.cjs --update-env
 */

const fs = require("node:fs");
const path = require("node:path");

const APP_DIR = path.resolve(__dirname);
const LOG_DIR = path.join(APP_DIR, "logs");
const PORT = process.env.PORT || 3002;

fs.mkdirSync(LOG_DIR, { recursive: true });

module.exports = {
  apps: [
    {
      name: "himayah",
      cwd: APP_DIR,
      script: "node_modules/next/dist/bin/next",
      // Bind ke loopback saja — akses publik hanya lewat nginx.
      args: `start -H 127.0.0.1 -p ${PORT}`,
      interpreter: "node",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      kill_timeout: 5000,
      listen_timeout: 10000,
      exp_backoff_restart_delay: 200,
      time: true,
      merge_logs: true,
      error_file: path.join(LOG_DIR, "pm2-error.log"),
      out_file: path.join(LOG_DIR, "pm2-out.log"),
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      env: {
        NODE_ENV: "production",
        PORT,
      },
    },
  ],
};
