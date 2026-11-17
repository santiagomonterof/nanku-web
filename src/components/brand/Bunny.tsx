"use client";

import { useEffect, useId, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { bunnyMeta as m, bunnyPaths as p } from "./paths";
import { cx } from "@/lib/cx";
import styles from "./Bunny.module.scss";

type BunnyProps = {
  className?: string;
  /** Borde tipo sticker, para usar sobre fotos o fondos de color (ver manual, pág. 7). */
  sticker?: boolean;
  /** Color de relleno. Por defecto, crema. */
  fill?: string;
  /** Color de línea. Por defecto, café. */
  line?: string;
  /** Los ojos y la carita siguen al cursor. */
  lookAt?: boolean;
  /** Parpadeo ocasional. */
  blink?: boolean;
  /** Texto alternativo; si se omite, el dibujo es decorativo. */
  title?: string;
};

const LOOK_RANGE = 5.5;

/**
 * El conejo de Nankuru Naisa, dibujado con las curvas originales del logotipo.
 * Los cachetes se recrean con un degradado radial que imita el desenfoque del manual.
 */
export default function Bunny({
  className,
  sticker = false,
  fill = "var(--cream)",
  line = "var(--brown)",
  lookAt = false,
  blink = false,
  title,
}: BunnyProps) {
  const ref = useRef<SVGSVGElement>(null);
  const cheekId = `cheek-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const eyeX = useSpring(mx, { stiffness: 140, damping: 14, mass: 0.6 });
  const eyeY = useSpring(my, { stiffness: 140, damping: 14, mass: 0.6 });
  // La carita acompaña la mirada con menos recorrido: da sensación de volumen.
  const faceX = useTransform(eyeX, (v) => v * 0.42);
  const faceY = useTransform(eyeY, (v) => v * 0.42);

  useEffect(() => {
    if (!lookAt) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const svg = ref.current;
    if (!svg) return;

    // Solo se calcula la mirada mientras el conejo está en pantalla.
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(svg);

    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      const rect = svg.getBoundingClientRect();
      const cx0 = rect.left + rect.width * 0.5;
      const cy0 = rect.top + rect.height * 0.64;
      const dx = e.clientX - cx0;
      const dy = e.clientY - cy0;
      const dist = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, dist / (rect.width * 0.9));
      mx.set((dx / dist) * reach * LOOK_RANGE);
      my.set((dy / dist) * reach * LOOK_RANGE);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [lookAt, mx, my]);

  return (
    <svg
      ref={ref}
      className={cx(styles.bunny, className)}
      viewBox={`0 0 ${m.width} ${m.height}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <radialGradient id={cheekId}>
          <stop offset="0" stopColor="#f2b7a9" />
          <stop offset=".49" stopColor="#f2b7a9" stopOpacity=".98" />
          <stop offset=".61" stopColor="#f2b7a9" stopOpacity=".84" />
          <stop offset=".725" stopColor="#f2b7a9" stopOpacity=".5" />
          <stop offset=".84" stopColor="#f2b7a9" stopOpacity=".16" />
          <stop offset=".96" stopColor="#f2b7a9" stopOpacity=".02" />
          <stop offset="1" stopColor="#f2b7a9" stopOpacity="0" />
        </radialGradient>
      </defs>

      {sticker && (
        <path d={p.headOuter} style={{ fill, stroke: fill }} strokeWidth={22} strokeLinejoin="round" />
      )}
      <path d={p.headOuter} style={{ fill }} />
      <path d={p.head} style={{ fill: line }} />
      <path d={p.earL} style={{ fill: line }} />
      <path d={p.earR} style={{ fill: line }} />

      <motion.g style={{ x: faceX, y: faceY }}>
        <circle className={styles.cheek} cx={m.cheekL.cx} cy={m.cheekL.cy} r={40} fill={`url(#${cheekId})`} />
        <circle className={styles.cheek} cx={m.cheekR.cx} cy={m.cheekR.cy} r={40} fill={`url(#${cheekId})`} />
        <path d={p.mouthOuter} style={{ fill }} />
        <path d={p.mouth} style={{ fill: line }} />
        <path d={p.teeth} style={{ fill: line }} />
        <path d={p.noseTop} style={{ fill: line }} />
        <path d={p.noseBottom} style={{ fill: line }} />
        <path
          d={p.noseHeart}
          transform={`translate(${m.nose.cx} ${m.nose.cy}) rotate(-12)`}
          fill="#f2b7a9"
        />
      </motion.g>

      <motion.g style={{ x: eyeX, y: eyeY }}>
        <ellipse
          className={blink ? styles.eye : undefined}
          cx={m.eyeL.cx}
          cy={m.eyeL.cy}
          rx={m.eyeL.rx}
          ry={m.eyeL.ry}
          style={{ fill: line }}
        />
        <ellipse
          className={blink ? styles.eye : undefined}
          cx={m.eyeR.cx}
          cy={m.eyeR.cy}
          rx={m.eyeR.rx}
          ry={m.eyeR.ry}
          style={{ fill: line }}
        />
      </motion.g>
    </svg>
  );
}
