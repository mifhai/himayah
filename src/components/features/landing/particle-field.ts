/*
 * Partikel cahaya di hero dan di panel halaman masuk: naik dari bawah kanvas lalu berkumpul membentuk
 * simbol Naungan (kubah, buaian, dan hati dari logo HIMAYAH; bentuknya di `hero-symbol.ts`). Hatinya
 * berdenyut pelan sesekali. Digambar di kanvas 2D dengan sprite yang dibuat sekali, supaya ratusan
 * partikel tetap 60 fps. Berhenti saat kanvasnya tidak terlihat atau tab disembunyikan.
 */

import { PULSE_CENTER, symbolParts, symbolTargets, type Point, type SymbolTarget, type Tint } from "./hero-symbol";

interface Particle {
  /** Partikel simbol menuju titik (nx, ny); selebihnya partikel lepas yang hanya melayang. */
  symbol: boolean;
  /** Ikut berdenyut bersama hati. */
  pulse: boolean;
  /** Titik tujuan di simbol, dalam satuan jari-jari */
  nx: number;
  ny: number;
  /** Titik berangkat (px) */
  sx: number;
  sy: number;
  /** Posisi partikel lepas (px) */
  x: number;
  y: number;
  vx: number;
  vy: number;
  delay: number;
  duration: number;
  size: number;
  tint: Tint;
  phase: number;
  speed: number;
  orbit: number;
  wobble: number;
  ox: number;
  oy: number;
}

/** Letak dan skala simbol di kanvas untuk satu bingkai: titik satuan (x, y) jatuh di (x0 + x*s, y0 + y*s). */
interface Placement {
  x0: number;
  y0: number;
  s: number;
}

export interface ParticleField {
  setAnimate(animate: boolean): void;
  destroy(): void;
}

/** Ukuran kanvas (px), untuk menentukan letak simbol. */
export interface FieldSize {
  width: number;
  height: number;
  /** Tinggi layar; kanvas hero bisa lebih tinggi dari layar */
  viewport: number;
}

/** Pusat dan jari-jari simbol di kanvas (px). */
export interface SymbolSpot {
  cx: number;
  cy: number;
  radius: number;
}

export type PlaceSymbol = (size: FieldSize) => SymbolSpot;

/** Emas dan koral sama dengan `--landing-gold` dan `--landing-coral`; krem dan hijau muda dibuat lembut. */
const TINTS: Record<Tint, string> = {
  gold: "227, 185, 85",
  cream: "246, 236, 214",
  mint: "150, 214, 186",
  coral: "247, 104, 90",
};
const LINE_COLOR = `rgb(${TINTS.gold})`;
/** Waktu (ms) ketika semua partikel sudah tiba dan garis simbol sudah tampil penuh. */
const SETTLED_AT = 9000;
const REPEL_RADIUS = 120;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function makeSprite(rgb: string): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = 64;
  sprite.height = 64;
  const context = sprite.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, `rgba(${rgb}, 1)`);
    gradient.addColorStop(0.16, `rgba(${rgb}, 0.85)`);
    gradient.addColorStop(0.42, `rgba(${rgb}, 0.22)`);
    gradient.addColorStop(1, `rgba(${rgb}, 0)`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  return sprite;
}

/** Letak simbol di hero. Harus sejalan dengan jarak atas teks hero di CSS (`.heroContent`). */
export function placeInHero({ width, height, viewport }: FieldSize): SymbolSpot {
  if (width >= 1024) {
    return { cx: width * 0.74, cy: Math.min(height, viewport) * 0.45, radius: Math.min(width * 0.18, viewport * 0.3) };
  }
  return {
    cx: width * 0.5,
    cy: clamp(viewport * 0.235, 140, 220),
    radius: Math.min(width * 0.29, viewport * 0.14, 140),
  };
}

/** `host` menerima gerak kursor dan dipantau keterlihatannya; `place` menentukan letak simbol di kanvas. */
export function createParticleField(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  place: PlaceSymbol = placeInHero,
): ParticleField | null {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const ctx: CanvasRenderingContext2D = context;

  const sprites: Record<Tint, HTMLCanvasElement> = {
    gold: makeSprite(TINTS.gold),
    cream: makeSprite(TINTS.cream),
    mint: makeSprite(TINTS.mint),
    coral: makeSprite(TINTS.coral),
  };
  const parts = symbolParts();
  const pointer = { x: 0, y: 0, active: false };
  let particles: Particle[] = [];
  let width = 1;
  let height = 1;
  let cx = 0;
  let cy = 0;
  let radius = 1;
  /** Ukuran partikel simbol ikut mengecil di layar sempit supaya garis kubah yang rapat tetap terpisah. */
  let dotScale = 1;
  let halo: CanvasGradient | null = null;
  let elapsed = 0;
  let last = 0;
  let frame = 0;
  let animate = false;
  let visible = true;

  function makeParticle(target: SymbolTarget | null): Particle {
    const roll = Math.random();
    return {
      symbol: target !== null,
      pulse: target?.pulse ?? false,
      nx: target?.x ?? 0,
      ny: target?.y ?? 0,
      sx: Math.random() * width,
      sy: height + 30 + Math.random() * height * 0.4,
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.01,
      vy: -(0.004 + Math.random() * 0.012),
      delay: 300 + Math.random() * 1500,
      duration: 2300 + Math.random() * 1700,
      size: target ? 6 + Math.random() * 10 : 4 + Math.random() * 9,
      tint: target?.tint ?? (roll < 0.62 ? "gold" : roll < 0.9 ? "cream" : "mint"),
      phase: Math.random() * Math.PI * 2,
      speed: 0.0005 + Math.random() * 0.0012,
      orbit: 0.6 + Math.random() * 2.4,
      wobble: (Math.random() - 0.5) * 0.6,
      ox: 0,
      oy: 0,
    };
  }

  function build() {
    // Jumlah partikel simbol mengikuti ukurannya; partikel lepas mengikuti luas kanvas.
    const targets = symbolTargets(Math.round(clamp(radius * 2.6, 220, 680)));
    const free = Math.round(clamp((width * height) / 1500, 240, 900) * 0.26);
    particles = [...targets.map(makeParticle), ...Array.from({ length: free }, () => makeParticle(null))];
  }

  /** Ukuran kanvas dan letak simbol. */
  function layout() {
    const rect = canvas.getBoundingClientRect();
    const firstLayout = particles.length === 0;
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    // Partikel berupa cahaya lembut, jadi 1,5x sudah tajam dan jauh lebih ringan daripada 2x di layar retina.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ({ cx, cy, radius } = place({ width, height, viewport: window.innerHeight || height }));
    dotScale = clamp(radius / 200, 0.55, 1);

    halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.9);
    halo.addColorStop(0, "rgba(227, 185, 85, 0.16)");
    halo.addColorStop(0.45, "rgba(227, 185, 85, 0.05)");
    halo.addColorStop(1, "rgba(227, 185, 85, 0)");

    if (firstLayout) build();
    else
      for (const particle of particles) {
        particle.x = Math.min(particle.x, width);
        particle.y = Math.min(particle.y, height);
      }
  }

  /** Garis tipis simbol di bawah partikel, muncul perlahan setelah sebagian besar partikel tiba. */
  function drawLines(rest: Placement, beat: Placement, strength: number) {
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = LINE_COLOR;
    ctx.fillStyle = LINE_COLOR;
    ctx.lineWidth = 1;
    for (const part of parts) {
      const { x0, y0, s } = part.pulse ? beat : rest;
      ctx.beginPath();
      let previous: Point | null = null;
      for (const segment of part.segments) {
        if (segment.from !== previous) ctx.moveTo(x0 + segment.from.x * s, y0 + segment.from.y * s);
        if (segment.kind === "line") ctx.lineTo(x0 + segment.to.x * s, y0 + segment.to.y * s);
        else
          ctx.bezierCurveTo(
            x0 + segment.c1.x * s,
            y0 + segment.c1.y * s,
            x0 + segment.c2.x * s,
            y0 + segment.c2.y * s,
            x0 + segment.to.x * s,
            y0 + segment.to.y * s,
          );
        previous = segment.to;
      }
      ctx.globalAlpha = strength * (part.fill ? 0.07 : 0.2);
      if (part.fill) ctx.fill();
      else ctx.stroke();
    }
  }

  function draw(dt: number) {
    const t = elapsed;
    const breathe = 1 + Math.sin(t * 0.0006) * 0.01;
    const r = radius * breathe;
    // Denyut hati: membesar sebentar dan lembut, kira-kira sekali tiap 2,6 detik.
    const pulse = 1 + Math.max(0, Math.sin(t * 0.0024)) ** 10 * 0.07;
    const rest: Placement = { x0: cx, y0: cy, s: r };
    const beat: Placement = {
      x0: cx + PULSE_CENTER.x * r * (1 - pulse),
      y0: cy + PULSE_CENTER.y * r * (1 - pulse),
      s: r * pulse,
    };

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);

    if (halo) {
      ctx.globalAlpha = 0.85 + Math.sin(t * 0.0006) * 0.15;
      ctx.fillStyle = halo;
      ctx.fillRect(cx - radius * 1.9, cy - radius * 1.9, radius * 3.8, radius * 3.8);
    }

    const lines = clamp((t - 2800) / 2600, 0, 1);
    if (lines > 0) drawLines(rest, beat, lines);

    ctx.globalCompositeOperation = "lighter";
    for (const particle of particles) {
      let px: number;
      let py: number;
      let alpha: number;

      if (particle.symbol) {
        const place = particle.pulse ? beat : rest;
        const tx = place.x0 + particle.nx * place.s;
        const ty = place.y0 + particle.ny * place.s;
        const progress = clamp((t - particle.delay) / particle.duration, 0, 1);
        if (progress < 1) {
          const eased = easeInOutCubic(progress);
          const dx = tx - particle.sx;
          const dy = ty - particle.sy;
          const bend = Math.sin(eased * Math.PI) * particle.wobble;
          px = particle.sx + dx * eased - dy * bend;
          py = particle.sy + dy * eased + dx * bend;
          alpha = 0.15 + 0.85 * eased;
        } else {
          const angle = t * particle.speed + particle.phase;
          const orbit = particle.orbit * dotScale;
          px = tx + Math.cos(angle) * orbit;
          py = ty + Math.sin(angle * 1.3) * orbit;
          alpha = 0.55 + 0.45 * Math.sin(angle * 1.7);
        }
      } else {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        if (particle.y < -20) {
          particle.y = height + 20;
          particle.x = Math.random() * width;
        }
        if (particle.x < -20) particle.x = width + 20;
        else if (particle.x > width + 20) particle.x = -20;
        px = particle.x;
        py = particle.y;
        alpha = 0.14 + 0.2 * (0.5 + 0.5 * Math.sin(t * particle.speed + particle.phase));
      }

      let pushX = 0;
      let pushY = 0;
      if (pointer.active) {
        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const distanceSq = dx * dx + dy * dy;
        if (distanceSq < REPEL_RADIUS * REPEL_RADIUS && distanceSq > 0.01) {
          const distance = Math.sqrt(distanceSq);
          const force = 1 - distance / REPEL_RADIUS;
          const push = force * force * 34;
          pushX = (dx / distance) * push;
          pushY = (dy / distance) * push;
        }
      }
      particle.ox += (pushX - particle.ox) * 0.09;
      particle.oy += (pushY - particle.oy) * 0.09;

      const size = particle.symbol ? particle.size * dotScale : particle.size;
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.drawImage(sprites[particle.tint], px + particle.ox - size / 2, py + particle.oy - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function tick(now: number) {
    const dt = Math.min(now - last, 48);
    last = now;
    elapsed += dt;
    draw(dt);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const run = animate && visible && !document.hidden;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  const resizeObserver = new ResizeObserver(() => {
    layout();
    if (!frame) draw(0);
  });
  const intersectionObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) visible = entry.isIntersecting;
    sync();
  });
  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
  };
  const handlePointerLeave = () => {
    pointer.active = false;
  };

  layout();
  resizeObserver.observe(canvas);
  intersectionObserver.observe(host);
  document.addEventListener("visibilitychange", sync);
  host.addEventListener("pointermove", handlePointerMove, { passive: true });
  host.addEventListener("pointerleave", handlePointerLeave);

  return {
    setAnimate(next) {
      animate = next;
      if (!animate) {
        // Saat gerak dimatikan, tampilkan simbol yang sudah utuh, bukan partikel yang berhenti di udara.
        pointer.active = false;
        elapsed = Math.max(elapsed, SETTLED_AT);
        for (const particle of particles) {
          particle.ox = 0;
          particle.oy = 0;
        }
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        draw(0);
      }
      sync();
    },
    destroy() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerleave", handlePointerLeave);
    },
  };
}
