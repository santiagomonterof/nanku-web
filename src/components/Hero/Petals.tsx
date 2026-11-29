"use client";

import { useEffect, useRef } from "react";

/*
 * Pétalos de sakura que caen en diagonal, giran como si tuvieran volumen y se
 * apartan del cursor. Canvas 2D: liviano incluso en celulares.
 */

type Petal = {
  x: number;
  y: number;
  /** Profundidad: los cercanos son más grandes, rápidos y nítidos. */
  z: number;
  size: number;
  rotation: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  vx: number;
  vy: number;
  phase: number;
  color: string;
  /** Empuje del cursor (se va apagando). */
  pushX: number;
  pushY: number;
};

const COLORS = ["#f6c3cf", "#f3b2c2", "#fbdbe2", "#ee9fb3", "#fff4f6"];

function makePetal(width: number, height: number, scatter: boolean): Petal {
  const z = 0.45 + Math.random() * 0.55;
  return {
    x: scatter ? Math.random() * width : -40 - Math.random() * width * 0.3,
    y: scatter ? Math.random() * height : Math.random() * height * 0.6 - height * 0.2,
    z,
    size: (7 + Math.random() * 7) * z,
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.03,
    flip: Math.random() * Math.PI * 2,
    flipSpeed: 0.02 + Math.random() * 0.03,
    vx: 0.55 + Math.random() * 0.6,
    vy: 0.35 + Math.random() * 0.45,
    phase: Math.random() * Math.PI * 2,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    pushX: 0,
    pushY: 0,
  };
}

function drawPetal(ctx: CanvasRenderingContext2D, s: number) {
  // Pétalo con la muesca característica en la punta.
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.72);
  ctx.lineTo(s * 0.22, -s);
  ctx.bezierCurveTo(s * 0.95, -s * 0.7, s * 0.75, s * 0.6, 0, s);
  ctx.bezierCurveTo(-s * 0.75, s * 0.6, -s * 0.95, -s * 0.7, -s * 0.22, -s);
  ctx.closePath();
  ctx.fill();
}

type PetalsProps = {
  /** Empiezan a caer cuando termina la pantalla de carga. */
  active: boolean;
  className?: string;
};

export default function Petals({ active, className }: PetalsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(false);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let petals: Petal[] = [];

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(34, Math.max(12, width / 48)));
      petals = Array.from({ length: count }, () => makePetal(width, height, true));
    };
    resize();

    const pointer = { x: -9999, y: -9999 };
    let fade = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(3, (now - last) / 16.67);
      last = now;
      if (activeRef.current) fade = Math.min(1, fade + 0.012 * dt);
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;

      for (const p of petals) {
        const sway = Math.sin(now * 0.0008 + p.phase) * 0.6;
        p.x += ((p.vx + sway) * p.z + p.pushX) * dt;
        p.y += (p.vy * p.z + p.pushY) * dt;
        p.rotation += p.spin * dt;
        p.flip += p.flipSpeed * dt;
        p.pushX *= 0.93;
        p.pushY *= 0.93;

        // El cursor los aparta con suavidad.
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 0.01) {
          const force = (1 - dist / 130) * 1.6;
          p.pushX += (dx / dist) * force;
          p.pushY += (dy / dist) * force;
        }

        if (p.x > width + 40 || p.y > height + 40) Object.assign(p, makePetal(width, height, false));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.max(0.15, Math.abs(Math.cos(p.flip))));
        ctx.globalAlpha = fade * (0.45 + p.z * 0.5);
        ctx.fillStyle = p.color;
        drawPetal(ctx, p.size);
        ctx.restore();
      }
      rafId = visible && !document.hidden ? requestAnimationFrame(tick) : null;
    };

    let visible = true;
    let rafId: number | null = null;
    const wake = () => {
      if (rafId === null && visible && !document.hidden) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    if (finePointer) window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", wake);
    wake();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
