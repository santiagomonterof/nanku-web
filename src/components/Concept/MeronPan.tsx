"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import styles from "./MeronPan.module.scss";

type MeronPanProps = {
  /** Progreso del horneado, de 0 a 1 (viene del scroll). */
  progress: MotionValue<number>;
  /** Ya salió del horno: aparece la carita y el vapor. */
  done: boolean;
};

const BROWN = "#4f3127";

// Silueta del pan (cúpula) y borde ondulado donde termina la galleta.
const DOME = "M44 214C44 128 114 66 200 66C286 66 356 128 356 214C356 252 296 270 200 270C104 270 44 252 44 214Z";
const BREAD = "M50 226C78 238 98 222 124 236C150 248 170 228 200 240C230 252 250 230 276 240C302 250 322 228 350 226C350 252 292 268 200 268C108 268 50 252 50 226Z";
const EDGE = "M50 226C78 238 98 222 124 236C150 248 170 228 200 240C230 252 250 230 276 240C302 250 322 228 350 226";

// Cuadrícula característica del meron pan: diagonales en los dos sentidos.
const GRID = [-120, -66, -12, 42, 96, 150, 204, 258, 312].flatMap((x) => [
  `M${x} 290L${x + 240} 50`,
  `M${x + 120} 50L${x + 360} 290`,
]);

const SUGAR = [
  [128, 120],
  [176, 98],
  [236, 104],
  [276, 132],
  [150, 160],
  [214, 150],
  [262, 182],
  [110, 188],
  [190, 198],
] as const;

/**
 * Ilustración del meron pan con el trazo de la marca.
 * Con el scroll se marca la cuadrícula, la masa crece y la galleta se dora.
 */
export default function MeronPan({ progress, done }: MeronPanProps) {
  const grid = useTransform(progress, [0.12, 0.34], [0, 1]);
  const rise = useTransform(progress, [0.36, 0.58], [0.78, 1]);
  const crust = useTransform(progress, [0.6, 0.9], ["#f7ecd4", "#eebb67"]);
  const bread = useTransform(progress, [0.6, 0.9], ["#fcf5e6", "#f5d9a4"]);
  const sugar = useTransform(progress, [0.8, 0.92], [0, 1]);
  const glow = useTransform(progress, [0.58, 0.92], [0, 1]);

  return (
    <svg className={styles.svg} viewBox="0 0 400 320" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="meronpan-dome">
          <path d={DOME} />
        </clipPath>
        <radialGradient id="meronpan-glow">
          <stop offset="0" stopColor="#fae6b6" />
          <stop offset=".55" stopColor="#f6c987" stopOpacity=".55" />
          <stop offset="1" stopColor="#f6c987" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Calor del horno */}
      <motion.ellipse cx="200" cy="180" rx="210" ry="150" fill="url(#meronpan-glow)" style={{ opacity: glow }} />

      {/* Vapor al salir del horno */}
      <g className={done ? styles.steamOn : styles.steam} fill="none" stroke={BROWN} strokeWidth="6" strokeLinecap="round">
        <path d="M160 52C148 36 172 26 160 8" />
        <path d="M200 44C188 26 212 16 200 -4" />
        <path d="M240 52C228 36 252 26 240 8" />
      </g>

      <ellipse cx="200" cy="282" rx="150" ry="13" fill={BROWN} opacity=".14" />

      <motion.g style={{ scaleY: rise, originX: 0.5, originY: 1 }}>
        <motion.path d={DOME} style={{ fill: crust }} />

        <g clipPath="url(#meronpan-dome)" fill="none" stroke={BROWN} strokeOpacity=".34" strokeWidth="5" strokeLinecap="round">
          {GRID.map((d) => (
            <motion.path key={d} d={d} style={{ pathLength: grid }} />
          ))}
        </g>

        <ellipse cx="148" cy="108" rx="44" ry="17" transform="rotate(-24 148 108)" fill="#fff" opacity=".38" />

        <motion.g style={{ opacity: sugar }} fill="#fffaf0">
          {SUGAR.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />
          ))}
        </motion.g>

        <motion.path d={BREAD} style={{ fill: bread }} />
        <path d={EDGE} fill="none" stroke={BROWN} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={DOME} fill="none" stroke={BROWN} strokeWidth="6" strokeLinejoin="round" />

        {/* Carita kawaii cuando está listo */}
        <motion.g
          initial={false}
          animate={done ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
          transition={{ type: "spring", stiffness: 380, damping: 14 }}
          style={{ originX: 0.5, originY: 0.5 }}
        >
          <ellipse cx="136" cy="196" rx="20" ry="12" fill="#f2b7a9" opacity=".9" />
          <ellipse cx="264" cy="196" rx="20" ry="12" fill="#f2b7a9" opacity=".9" />
          <g fill="none" stroke={BROWN} strokeWidth="6" strokeLinecap="round">
            <path d="M152 178Q166 162 180 178" />
            <path d="M220 178Q234 162 248 178" />
            <path d="M188 196Q200 208 212 196" />
          </g>
        </motion.g>
      </motion.g>
    </svg>
  );
}
