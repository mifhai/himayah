"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./landing.module.css";
import { useLandingMotion } from "./landing-motion";

/** Kemiringan terbesar (derajat) saat kursor di tepi kartu. */
const MAX_TILT_X = 9;
const MAX_TILT_Y = 12;

/**
 * Kartu yang miring mengikuti kursor dalam 3D, dengan kilau di bawah kursor. Hanya untuk
 * perangkat bertetikus, dan mati saat animasi dijeda atau gerak diminta dikurangi.
 * Kursor dibaca dari bingkai luar yang tidak ikut miring, supaya ukurannya tetap.
 */
export function TiltCard({ children }: { children: ReactNode }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const { animate } = useLandingMotion();

  useEffect(() => {
    const scene = sceneRef.current;
    const card = cardRef.current;
    if (!scene || !card || !animate) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let hovering = false;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    const render = () => {
      current.x += (target.x - current.x) * 0.14;
      current.y += (target.y - current.y) * 0.14;
      card.style.setProperty("--rx", `${current.x.toFixed(3)}deg`);
      card.style.setProperty("--ry", `${current.y.toFixed(3)}deg`);
      const settling = Math.abs(target.x - current.x) > 0.01 || Math.abs(target.y - current.y) > 0.01;
      frame = hovering || settling ? requestAnimationFrame(render) : 0;
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = scene.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      target.x = -ny * MAX_TILT_X * 2;
      target.y = nx * MAX_TILT_Y * 2;
      card.style.setProperty("--gx", `${((nx + 0.5) * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${((ny + 0.5) * 100).toFixed(1)}%`);
      start();
    };
    const handleEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hovering = true;
      card.setAttribute("data-tilting", "");
      start();
    };
    const handleLeave = () => {
      hovering = false;
      target.x = 0;
      target.y = 0;
      card.removeAttribute("data-tilting");
      start();
    };

    scene.addEventListener("pointerenter", handleEnter);
    scene.addEventListener("pointermove", handleMove);
    scene.addEventListener("pointerleave", handleLeave);
    return () => {
      scene.removeEventListener("pointerenter", handleEnter);
      scene.removeEventListener("pointermove", handleMove);
      scene.removeEventListener("pointerleave", handleLeave);
      cancelAnimationFrame(frame);
      card.removeAttribute("data-tilting");
      for (const property of ["--rx", "--ry", "--gx", "--gy"]) card.style.removeProperty(property);
    };
  }, [animate]);

  return (
    <div ref={sceneRef} className={styles.tiltScene}>
      <div ref={cardRef} className={styles.tiltCard}>
        {children}
        <span aria-hidden="true" className={styles.glare} />
      </div>
    </div>
  );
}
