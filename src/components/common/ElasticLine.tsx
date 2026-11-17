"use client";

import { useEffect, useRef } from "react";
import { cx } from "@/lib/cx";
import styles from "./ElasticLine.module.scss";

const HEIGHT = 200;
const MID = HEIGHT / 2;
const LIMIT = MID - 12;

const lerp = (a: number, b: number, t: number) => a * (1 - t) + b * t;

/**
 * Línea divisoria que se comporta como una cuerda: se curva siguiendo al cursor
 * y, al soltarla, vuelve vibrando a su lugar (curva de Bézier cuadrática).
 */
export default function ElasticLine({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const wrapEl = wrap.current;
    const boxEl = box.current;
    const pathEl = path.current;
    if (!wrapEl || !boxEl || !pathEl) return;

    let width = wrapEl.clientWidth;
    let progress = 0;
    let x = 0.5;
    let time = Math.PI / 2;
    let reqId: number | null = null;

    const setPath = (value: number) => {
      pathEl.setAttribute("d", `M0 ${MID} Q${width * x} ${MID + value}, ${width} ${MID}`);
    };

    const resetAnimation = () => {
      time = Math.PI / 2;
      progress = 0;
    };

    const animateOut = () => {
      const newProgress = progress * Math.sin(time);
      progress = lerp(progress, 0, 0.025);
      time += 0.2;
      setPath(newProgress);
      if (Math.abs(progress) > 0.75) {
        reqId = requestAnimationFrame(animateOut);
      } else {
        resetAnimation();
        setPath(0);
        reqId = null;
      }
    };

    const onEnter = () => {
      if (reqId) {
        cancelAnimationFrame(reqId);
        reqId = null;
        resetAnimation();
      }
    };

    const onMove = (e: MouseEvent) => {
      const bounds = pathEl.getBoundingClientRect();
      x = bounds.width ? (e.clientX - bounds.left) / bounds.width : 0.5;
      progress = Math.max(-LIMIT, Math.min(LIMIT, progress + e.movementY));
      setPath(progress);
    };

    const onLeave = () => {
      animateOut();
    };

    const resize = new ResizeObserver(() => {
      width = wrapEl.clientWidth;
      setPath(progress);
    });

    setPath(0);
    resize.observe(wrapEl);
    boxEl.addEventListener("mouseenter", onEnter);
    boxEl.addEventListener("mousemove", onMove);
    boxEl.addEventListener("mouseleave", onLeave);

    return () => {
      resize.disconnect();
      boxEl.removeEventListener("mouseenter", onEnter);
      boxEl.removeEventListener("mousemove", onMove);
      boxEl.removeEventListener("mouseleave", onLeave);
      if (reqId) cancelAnimationFrame(reqId);
    };
  }, []);

  return (
    <div ref={wrap} className={cx(styles.line, className)} aria-hidden="true">
      <div ref={box} className={styles.box} />
      <svg className={styles.svg} height={HEIGHT}>
        <path ref={path} />
      </svg>
    </div>
  );
}
