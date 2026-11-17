"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { cx } from "@/lib/cx";
import styles from "./Magnetic.module.scss";

type MagneticProps = {
  children: ReactNode;
  className?: string;
  /** Cuánto sigue al cursor (0–1). */
  strength?: number;
};

/**
 * Efecto magnético: el contenido se estira hacia el cursor y vuelve con rebote elástico.
 * Solo se activa con mouse; en táctil no hace nada.
 */
export default function Magnetic({ children, className, strength = 0.35 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const xTo = gsap.quickTo(el, "x", { duration: 1, ease: "elastic.out(1, 0.3)" });
    const yTo = gsap.quickTo(el, "y", { duration: 1, ease: "elastic.out(1, 0.3)" });

    const onMove = (e: MouseEvent) => {
      const { height, width, left, top } = el.getBoundingClientRect();
      xTo((e.clientX - (left + width / 2)) * strength);
      yTo((e.clientY - (top + height / 2)) * strength);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "transform" });
    };
  }, [strength]);

  return (
    <div ref={ref} className={cx(styles.magnetic, className)}>
      {children}
    </div>
  );
}
