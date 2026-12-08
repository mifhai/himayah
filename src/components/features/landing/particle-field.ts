/*
 * Partikel cahaya di hero: naik dari balik siluet pesantren lalu berkumpul membentuk bintang
 * segi delapan yang berputar pelan. Digambar di kanvas 2D dengan sprite yang dibuat sekali,
 * supaya ratusan partikel tetap 60 fps. Berhenti saat hero tidak terlihat atau tab disembunyikan.
 */

interface Particle {
  star: boolean;
  /** Titik tujuan di bintang, dalam satuan jari-jari */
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
  sprite: number;
  phase: number;
  speed: number;
  orbit: number;
  wobble: number;
  ox: number;
  oy: number;
}

export interface ParticleField {
  setAnimate(animate: boolean): void;
  destroy(): void;
}

/** Emas, krem, dan hijau muda, sama dengan token landing page. */
const SPRITE_COLORS = ["227, 185, 85", "246, 236, 214", "150, 214, 186"] as const;
const SQUARE_RADIUS = 0.86;
const INNER_RADIUS = 0.42;
const CORE_RADIUS = 0.2;
/** Waktu (ms) ketika semua partikel sudah tiba dan garis bintang sudah tampil penuh. */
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

/** Titik-titik bintang: dua persegi, lingkaran luar dan dalam, dan bintang kecil di tengah. */
function starTargets(count: number): [number, number][] {
  const points: [number, number][] = [];
  const jitter = () => (Math.random() - 0.5) * 0.014;
  const squares = Math.round(count * 0.54);
  const outer = Math.round(count * 0.22);
  const inner = Math.round(count * 0.12);
  const core = Math.max(0, count - squares - outer - inner);

  const octagram = (total: number, radius: number, rotation: number) => {
    const perSquare = Math.max(1, Math.ceil(total / 2));
    for (let index = 0; index < total; index++) {
      const offset = rotation + (index % 2 === 0 ? 0 : Math.PI / 4);
      const t = ((Math.floor(index / 2) + 0.5) / perSquare) * 4;
      const edge = Math.floor(t);
      const f = t - edge;
      const a0 = offset + (edge * Math.PI) / 2;
      const a1 = a0 + Math.PI / 2;
      points.push([
        (Math.cos(a0) * (1 - f) + Math.cos(a1) * f) * radius + jitter(),
        (Math.sin(a0) * (1 - f) + Math.sin(a1) * f) * radius + jitter(),
      ]);
    }
  };
  const ring = (total: number, radius: number) => {
    for (let index = 0; index < total; index++) {
      const angle = (index / total) * Math.PI * 2;
      points.push([Math.cos(angle) * radius + jitter(), Math.sin(angle) * radius + jitter()]);
    }
  };

  octagram(squares, SQUARE_RADIUS, 0);
  ring(outer, 1);
  ring(inner, INNER_RADIUS);
  octagram(core, CORE_RADIUS, Math.PI / 8);

  for (let index = points.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    const current = points[index];
    const other = points[swap];
    if (current && other) {
      points[index] = other;
      points[swap] = current;
    }
  }
  return points;
}

export function createParticleField(canvas: HTMLCanvasElement, host: HTMLElement): ParticleField | null {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const ctx: CanvasRenderingContext2D = context;

  const sprites = SPRITE_COLORS.map(makeSprite);
  const pointer = { x: 0, y: 0, active: false };
  let particles: Particle[] = [];
  let width = 1;
  let height = 1;
  let cx = 0;
  let cy = 0;
  let radius = 1;
  let halo: CanvasGradient | null = null;
  let elapsed = 0;
  let last = 0;
  let frame = 0;
  let animate = false;
  let visible = true;

  function build() {
    const total = Math.round(clamp((width * height) / 1500, 240, 900));
    const targets = starTargets(Math.round(total * 0.74));
    particles = Array.from({ length: total }, (_, index): Particle => {
      const target = targets[index];
      const star = target !== undefined;
      const roll = Math.random();
      return {
        star,
        nx: target?.[0] ?? 0,
        ny: target?.[1] ?? 0,
        sx: Math.random() * width,
        sy: height + 30 + Math.random() * height * 0.4,
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.01,
        vy: -(0.004 + Math.random() * 0.012),
        delay: 300 + Math.random() * 1500,
        duration: 2300 + Math.random() * 1700,
        size: star ? 6 + Math.random() * 10 : 4 + Math.random() * 9,
        sprite: roll < 0.62 ? 0 : roll < 0.9 ? 1 : 2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.0005 + Math.random() * 0.0012,
        orbit: 0.6 + Math.random() * 2.4,
        wobble: (Math.random() - 0.5) * 0.6,
        ox: 0,
        oy: 0,
      };
    });
  }

  /** Ukuran kanvas dan letak bintang. Harus sejalan dengan jarak atas teks hero di CSS. */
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

    const viewport = window.innerHeight || height;
    if (width >= 1024) {
      cx = width * 0.74;
      cy = Math.min(height, viewport) * 0.45;
      radius = Math.min(width * 0.18, viewport * 0.3);
    } else {
      cx = width * 0.5;
      cy = clamp(viewport * 0.235, 140, 220);
      radius = Math.min(width * 0.29, viewport * 0.14, 140);
    }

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

  function drawGeometry(r: number, rotation: number, strength: number) {
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = "rgb(227, 185, 85)";
    ctx.lineWidth = 1;
    ctx.globalAlpha = strength * 0.22;
    ctx.beginPath();
    for (const offset of [0, Math.PI / 4]) {
      for (let corner = 0; corner <= 4; corner++) {
        const angle = offset + rotation + (corner * Math.PI) / 2;
        const x = cx + Math.cos(angle) * r * SQUARE_RADIUS;
        const y = cy + Math.sin(angle) * r * SQUARE_RADIUS;
        if (corner === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.moveTo(cx + r, cy);
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.moveTo(cx + r * INNER_RADIUS, cy);
    ctx.arc(cx, cy, r * INNER_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = strength * 0.1;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.22, 0, Math.PI * 2);
    ctx.stroke();
  }

  function draw(dt: number) {
    const t = elapsed;
    const rotation = t * 0.000035;
    const breathe = 1 + Math.sin(t * 0.0006) * 0.014;
    const r = radius * breathe;
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);

    if (halo) {
      ctx.globalAlpha = 0.85 + Math.sin(t * 0.0006) * 0.15;
      ctx.fillStyle = halo;
      ctx.fillRect(cx - radius * 1.9, cy - radius * 1.9, radius * 3.8, radius * 3.8);
    }

    const geometry = clamp((t - 2800) / 2600, 0, 1);
    if (geometry > 0) drawGeometry(r, rotation, geometry);

    ctx.globalCompositeOperation = "lighter";
    for (const particle of particles) {
      let px: number;
      let py: number;
      let alpha: number;

      if (particle.star) {
        const tx = cx + (particle.nx * cos - particle.ny * sin) * r;
        const ty = cy + (particle.nx * sin + particle.ny * cos) * r;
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
          px = tx + Math.cos(angle) * particle.orbit;
          py = ty + Math.sin(angle * 1.3) * particle.orbit;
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

      const sprite = sprites[particle.sprite];
      if (!sprite) continue;
      const size = particle.size;
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.drawImage(sprite, px + particle.ox - size / 2, py + particle.oy - size / 2, size, size);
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
        // Saat gerak dimatikan, tampilkan bintang yang sudah utuh, bukan partikel yang berhenti di udara.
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
