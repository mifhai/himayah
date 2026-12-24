/*
 * Panggung adegan payung: menerjemahkan letak gulir, pilihan pembaca, dan kursor menjadi keadaan adegan, lalu
 * menggambarnya. Dimuat terpisah sesudah halaman tampil, jadi teks dan nomor pertolongan tidak menunggunya.
 */

import { readSceneColors } from "./colors";
import type { Cue } from "./cue";
import { clamp01, damp, smoothstep } from "./math";
import { createUmbrellaScene, type UmbrellaScene } from "./scene";
import type { SceneState } from "./state";
import { applyCue, applyIntro, approach, mix, viewState, type Frame, type ViewId } from "./views";

/** Sama dengan batas tata letak dua kolom di halaman-depan.module.css. */
const WIDE_QUERY = "(min-width: 60rem)";
const INTRO_SECONDS = 2.9;
/** Ruang di bawah layar yang tertutup bilah nomor pertolongan, dan tepi lembar yang bergelombang (px). */
const HELP_BAR = 92;
const SHEET_EDGE = 14;
/** Tinggi bilah logo di halaman masuk (px). */
const HEADER = 60;
/** Waktu adegan saat gerak dimatikan: hujannya tergambar, tetapi diam. */
const STILL_TIME = 40;
const MAX_RATIO = 2;

export interface Stage {
  setAnimate: (animate: boolean) => void;
  setCue: (cue: Cue) => void;
  destroy: () => void;
}

interface Anchor {
  id: ViewId;
  element: HTMLElement;
  top: number;
  height: number;
}

export function createStage(
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  initial: { animate: boolean; cue: Cue; onLost: () => void }
): Stage | null {
  const created = createUmbrellaScene(canvas, readSceneColors(root));
  if (!created) return null;
  const scene: UmbrellaScene = created;

  let { animate, cue } = initial;
  const media = window.matchMedia(WIDE_QUERY);
  const anchors: Anchor[] = Array.from(root.querySelectorAll<HTMLElement>("[data-view]")).map((element) => ({
    id: element.dataset.view as ViewId,
    element,
    top: 0,
    height: 0,
  }));
  const covers = Array.from(root.querySelectorAll<HTMLElement>("[data-cover]"));
  let coverRanges: { top: number; bottom: number }[] = [];
  let views: SceneState[] = [];
  let screen = { width: 1, height: 1 };
  let ratio = Math.min(window.devicePixelRatio || 1, MAX_RATIO);

  const target = viewState("pembuka", 1, 1, null);
  const state = viewState("pembuka", 1, 1, null);
  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0, gust: 0 };
  let clock = STILL_TIME;
  let introAt = animate && window.scrollY < 40 ? 0 : 1;
  let last = 0;
  let frame = 0;
  let slow = 0;

  /** Letak celah payung di layar saat bagiannya dibaca: di pembuka di bawah judul, di bagian lain di atas layar. */
  function tallFrame(anchor: Anchor): Frame | null {
    if (media.matches) return null;
    const { width, height } = screen;
    const visible = window.innerHeight;
    if (anchor.id === "pembuka") return { left: 0, top: anchor.top, width, height: Math.max(visible - HELP_BAR - anchor.top, 150) };
    // Di halaman masuk payungnya diam di bawah logo.
    const top = anchor.id === "masuk" ? HEADER : 0;
    return { left: 0, top, width, height: Math.min(anchor.height, height) - SHEET_EDGE - top };
  }

  function readViews() {
    views = anchors.map((anchor) => {
      const view = viewState(anchor.id, screen.width, screen.height, tallFrame(anchor));
      applyCue(view, anchor.id, cue);
      return view;
    });
  }

  function measure() {
    const scrollY = window.scrollY;
    for (const anchor of anchors) {
      const rect = anchor.element.getBoundingClientRect();
      anchor.top = rect.top + scrollY;
      anchor.height = rect.height;
    }
    // Di tata letak dua kolom lembarnya tembus pandang, kecuali yang bertanda `always`.
    coverRanges = covers.filter((cover) => !media.matches || cover.dataset.cover === "always").map((cover) => {
      const rect = cover.getBoundingClientRect();
      return { top: rect.top + scrollY, bottom: rect.bottom + scrollY };
    });
    screen = { width: canvas.clientWidth, height: canvas.clientHeight };
    scene.resize(screen.width, screen.height, ratio);
  }

  /** Pemandangan untuk letak gulir sekarang. Tanpa gerak, langsung ke pemandangan terdekat tanpa peralihan. */
  function aim() {
    const middle = window.scrollY + window.innerHeight / 2;
    const center = (anchor: Anchor) => anchor.top + anchor.height / 2;
    let index = 0;
    for (let i = 1; i < anchors.length; i++) {
      const anchor = anchors[i];
      if (anchor && center(anchor) <= middle) index = i;
    }
    const from = anchors[index];
    const to = anchors[index + 1];
    const fromView = views[index];
    const toView = views[index + 1] ?? fromView;
    if (!from || !fromView || !toView) return;
    const progress = to ? clamp01((middle - center(from)) / Math.max(center(to) - center(from), 1)) : 0;
    mix(target, fromView, toView, animate ? smoothstep(0.24, 0.8, progress) : Math.round(progress));
  }

  /** Lembar teks yang menutup seluruh layar membuat adegan tidak terlihat, jadi tidak perlu digambar. */
  function hidden() {
    const top = window.scrollY;
    const bottom = top + window.innerHeight;
    return coverRanges.some((range) => range.top <= top && range.bottom >= bottom);
  }

  function still() {
    aim();
    approach(state, target, 1);
    if (!hidden()) scene.draw(state, clock);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const seconds = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (hidden()) return;

    aim();
    clock += seconds;
    if (introAt < 1) {
      // Pembaca yang langsung menggulir tidak perlu menunggu pembukanya selesai.
      const hurry = window.scrollY > window.innerHeight * 0.3 ? 3 : 1;
      introAt = Math.min(introAt + (seconds * hurry) / INTRO_SECONDS, 1);
      approach(state, target, 1);
      applyIntro(state, introAt, media.matches);
    } else {
      approach(state, target, 1 - Math.exp(-5.5 * seconds));
    }
    pointer.smoothX = damp(pointer.smoothX, pointer.x, 3, seconds);
    pointer.smoothY = damp(pointer.smoothY, pointer.y, 3, seconds);
    pointer.gust = damp(pointer.gust, 0, 1.1, seconds);
    state.pointerX = pointer.smoothX;
    state.pointerY = -pointer.smoothY;
    state.gust = pointer.gust;
    const azimuth = state.azimuth;
    const elevation = state.elevation;
    state.azimuth += pointer.smoothX * 0.07;
    state.elevation += pointer.smoothY * 0.025;
    scene.draw(state, clock);
    state.azimuth = azimuth;
    state.elevation = elevation;

    // Ponsel yang kewalahan mendapat gambar yang lebih ringan.
    slow = seconds > 0.026 ? slow + 1 : Math.max(slow - 1, 0);
    if (slow > 45 && ratio > 1) {
      ratio = Math.max(1, ratio * 0.75);
      slow = 0;
      scene.resize(screen.width, screen.height, ratio);
    }
  }

  function play() {
    cancelAnimationFrame(frame);
    if (animate && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else {
      still();
    }
  }

  const onScroll = () => {
    if (animate) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(still);
  };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    pointer.gust = Math.min(pointer.gust + 0.12, 1);
  };
  const onLayout = () => {
    measure();
    readViews();
    if (!animate) still();
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    initial.onLost();
  };

  const sizes = new ResizeObserver(onLayout);
  sizes.observe(root);
  sizes.observe(canvas);
  const theme = new MutationObserver(() => {
    scene.setColors(readSceneColors(root));
    if (!animate) still();
  });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", play);
  canvas.addEventListener("webglcontextlost", onLost);

  measure();
  readViews();
  play();

  return {
    setAnimate: (next) => {
      if (next === animate) return;
      animate = next;
      introAt = 1;
      play();
    },
    setCue: (next) => {
      cue = next;
      readViews();
      if (!animate) still();
    },
    destroy: () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      theme.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", play);
      canvas.removeEventListener("webglcontextlost", onLost);
      scene.destroy();
    },
  };
}

