"use client";

import type { CSSProperties, ReactNode, RefObject } from "react";
import { motion, type MotionValue, type Variants } from "motion/react";
import { cx } from "@/lib/cx";
import {
  BigPlant,
  BR,
  BunnyClock,
  CalpisGlass,
  Lantern,
  LuckyCat,
  MenuBoards,
  OkinawaPrint,
  SakuraWindow,
  Shelf,
  Shisa,
  SmallPlant,
  SweetsPlate,
  TeaTable,
} from "./art";
import styles from "./stickers.module.scss";

/*
 * Stickers de la cafetería repartidos alrededor del logo, al estilo de los
 * libros "sticker therapy": primero se ve la silueta de cada uno y luego cae
 * en su lugar. Al pasar el cursor, el sticker se levanta como si se despegara.
 */

type Phase = "hidden" | "shown";
type Depth = "near" | "far";

type Deco = {
  /** Nombre de la clase con su posición (en stickers.module.scss). */
  id: string;
  /** Recorte del dibujo: x, y, ancho, alto (en unidades del dibujo). */
  viewBox: [number, number, number, number];
  /** Orden en que cae. */
  order: number;
  /** Los cercanos se mueven más con el cursor y el scroll. */
  depth: Depth;
  art: ReactNode;
};

const DECOS: Deco[] = [
  { id: "lanternLeft", viewBox: [-42, -16, 84, 168], order: 0, depth: "near", art: <Lantern /> },
  { id: "lanternRight", viewBox: [-42, -16, 84, 168], order: 1, depth: "near", art: <Lantern /> },
  { id: "shisaLeft", viewBox: [-50, -82, 96, 100], order: 2, depth: "near", art: <Shisa /> },
  { id: "shisaRight", viewBox: [-46, -82, 96, 100], order: 3, depth: "near", art: <Shisa flip /> },
  { id: "teaTable", viewBox: [-76, -70, 152, 152], order: 4, depth: "near", art: <TeaTable /> },
  { id: "menu", viewBox: [-20, -26, 166, 152], order: 5, depth: "near", art: <MenuBoards /> },
  { id: "plant", viewBox: [-80, -118, 160, 136], order: 6, depth: "near", art: <BigPlant /> },
  { id: "window", viewBox: [-22, -14, 156, 134], order: 7, depth: "far", art: <SakuraWindow /> },
  { id: "shelf", viewBox: [-16, -74, 172, 114], order: 8, depth: "far", art: <Shelf /> },
  { id: "cat", viewBox: [-36, -74, 70, 94], order: 9, depth: "far", art: <LuckyCat /> },
  { id: "sweets", viewBox: [-60, -52, 120, 80], order: 10, depth: "far", art: <SweetsPlate /> },
  { id: "calpis", viewBox: [-26, -80, 56, 98], order: 11, depth: "far", art: <CalpisGlass /> },
  { id: "clock", viewBox: [-12, -22, 68, 84], order: 12, depth: "far", art: <BunnyClock /> },
  { id: "print", viewBox: [-16, -16, 96, 84], order: 13, depth: "far", art: <OkinawaPrint /> },
  { id: "smallPlant", viewBox: [-38, -78, 76, 96], order: 14, depth: "far", art: <SmallPlant /> },
];

// ── Animación ──────────────────────────────────────────────────────────

/** Las siluetas aparecen apenas se va la pantalla de carga. */
const appear: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { delay: 0.25, duration: 0.6 } },
};

const FIRST_STICKER = 0.6;
const STICKER_GAP = 0.08;

/** Cada sticker cae desde arriba, algo girado, y se asienta en su silueta. */
const drop: Variants = {
  hidden: (i: number) => ({ opacity: 0, y: -40, scale: 1.18, rotate: i % 2 ? 9 : -9 }),
  shown: (i: number) => {
    const delay = FIRST_STICKER + i * STICKER_GAP;
    return {
      opacity: 1,
      y: 0,
      scale: 1,
      rotate: 0,
      transition: { delay, type: "spring", stiffness: 430, damping: 22, mass: 0.8, opacity: { delay, duration: 0.12 } },
    };
  },
};

const lift = { y: -8, scale: 1.06, rotate: -3 };
const liftSpring = { type: "spring", stiffness: 420, damping: 15 } as const;

function Sticker({ order, children }: { order: number; children: ReactNode }) {
  return (
    <g>
      {/* Silueta "impresa" donde va el sticker; se asoma cuando lo levantas. */}
      <motion.g variants={appear} className={styles.slot}>
        <g filter="url(#hero-slot)">{children}</g>
      </motion.g>
      <motion.g variants={drop} custom={order}>
        <motion.g className={styles.sticker} whileHover={lift} whileTap={lift} transition={liftSpring}>
          <g filter="url(#hero-sticker)">{children}</g>
        </motion.g>
      </motion.g>
    </g>
  );
}

/** Borde blanco con sombra (sticker) y silueta de plantilla, compartidos por todos. */
function StickerFilters() {
  return (
    <svg className={styles.defs} width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id="hero-sticker" x="-20%" y="-20%" width="140%" height="145%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="6" result="spread" />
          <feFlood floodColor="#fffdf6" result="paper" />
          <feComposite in="paper" in2="spread" operator="in" result="border" />
          <feDropShadow in="border" dx="0" dy="5" stdDeviation="4" floodColor={BR} floodOpacity="0.22" result="lifted" />
          <feMerge>
            <feMergeNode in="lifted" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="hero-slot" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="6" result="outer" />
          <feMorphology in="SourceAlpha" operator="dilate" radius="3.5" result="inner" />
          <feFlood floodColor="#eadfca" result="fillColor" />
          <feComposite in="fillColor" in2="inner" operator="in" result="fill" />
          <feComposite in="outer" in2="inner" operator="out" result="ring" />
          <feFlood floodColor="#cdb898" result="ringColor" />
          <feComposite in="ringColor" in2="ring" operator="in" result="ringFill" />
          <feMerge>
            <feMergeNode in="fill" />
            <feMergeNode in="ringFill" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}

type HeroStickersProps = {
  state: Phase;
  /** Capas que mueve el cursor (más los cercanos que los lejanos). */
  nearRef: RefObject<HTMLDivElement | null>;
  farRef: RefObject<HTMLDivElement | null>;
  /** Desplazamiento con el scroll de cada capa. */
  nearY: MotionValue<string>;
  farY: MotionValue<string>;
};

export default function HeroStickers({ state, nearRef, farRef, nearY, farY }: HeroStickersProps) {
  const layers: Array<{ depth: Depth; ref: RefObject<HTMLDivElement | null>; y: MotionValue<string> }> = [
    { depth: "far", ref: farRef, y: farY },
    { depth: "near", ref: nearRef, y: nearY },
  ];

  return (
    <div className={styles.decor} aria-hidden="true">
      <StickerFilters />
      {layers.map((layer) => (
        <motion.div key={layer.depth} className={styles.plane} style={{ y: layer.y }}>
          <div ref={layer.ref} className={styles.plane}>
            {DECOS.filter((deco) => deco.depth === layer.depth).map((deco) => (
              <div key={deco.id} className={cx(styles.deco, styles[deco.id])} style={{ "--vbw": deco.viewBox[2] } as CSSProperties}>
                <motion.svg viewBox={deco.viewBox.join(" ")} initial="hidden" animate={state} focusable="false">
                  <Sticker order={deco.order}>{deco.art}</Sticker>
                </motion.svg>
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
