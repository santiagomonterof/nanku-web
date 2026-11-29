"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { motion, useTransform, type MotionValue, type Variants } from "motion/react";
import gsap from "gsap";
import { cx } from "@/lib/cx";
import { HibiscusBranch, PalmTree, Seascape, Shisa } from "./art";
import styles from "./HeroDecor.module.scss";

/*
 * Okinawa alrededor del logo, en tres planos de profundidad:
 *  - lejos: el mar turquesa con islas, un castillo rojo y una sabani;
 *  - medio: dos palmeras que enmarcan los costados;
 *  - cerca: ramas de hibisco arriba y una pareja de shisa abajo.
 * Cada plano se mueve distinto con el cursor y con el scroll (parallax).
 */

type Phase = "hidden" | "shown";
type Depth = "far" | "mid" | "near";
type Kind = "landscape" | "tree" | "branch" | "guardian";

type Piece = {
  /** Clase con la posición (HeroDecor.module.scss). */
  id: string;
  kind: Kind;
  depth: Depth;
  viewBox: string;
  /** Cómo encaja el dibujo en su caja. */
  fit: string;
  order: number;
  art: ReactNode;
};

const PIECES: Piece[] = [
  { id: "landscape", kind: "landscape", depth: "far", viewBox: "0 0 1600 400", fit: "xMidYMax slice", order: 0, art: <Seascape /> },
  { id: "treeLeft", kind: "tree", depth: "mid", viewBox: "0 0 220 800", fit: "xMinYMax meet", order: 0, art: <PalmTree /> },
  { id: "treeRight", kind: "tree", depth: "mid", viewBox: "0 0 220 800", fit: "xMinYMax meet", order: 1, art: <PalmTree /> },
  { id: "branchLeft", kind: "branch", depth: "near", viewBox: "-14 0 380 180", fit: "xMidYMid meet", order: 0, art: <HibiscusBranch /> },
  { id: "branchRight", kind: "branch", depth: "near", viewBox: "-14 0 380 180", fit: "xMidYMid meet", order: 1, art: <HibiscusBranch /> },
  // La pareja de shisa: boca abierta a la izquierda, cerrada a la derecha (mirando al centro).
  { id: "shisaLeft", kind: "guardian", depth: "near", viewBox: "-70 -125 140 165", fit: "xMidYMax meet", order: 0, art: <Shisa open /> },
  { id: "shisaRight", kind: "guardian", depth: "near", viewBox: "-70 -125 140 165", fit: "xMidYMax meet", order: 1, art: <Shisa /> },
];

// ── Entradas ───────────────────────────────────────────────────────────

/** `i`: orden de entrada; `dir`: -1 si entra desde la izquierda, 1 desde la derecha. */
type Cue = { i: number; dir: number };

const EASE = [0.22, 1, 0.36, 1] as const;

const enter: Record<Kind, Variants> = {
  // El paisaje sube despacio desde el horizonte.
  landscape: {
    hidden: { opacity: 0, y: 50 },
    shown: { opacity: 1, y: 0, transition: { delay: 0.25, duration: 1.9, ease: EASE } },
  },
  // Los árboles aparecen desde los costados.
  tree: {
    hidden: ({ dir }: Cue) => ({ opacity: 0, x: dir * 70 }),
    shown: ({ i }: Cue) => ({ opacity: 1, x: 0, transition: { delay: 0.4 + i * 0.12, duration: 1.6, ease: EASE } }),
  },
  // Los shisa suben con rebote, como estatuas que aparecen a cuidar la casa.
  guardian: {
    hidden: { opacity: 0, y: 50, scale: 0.8 },
    shown: ({ i }: Cue) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { delay: 1.15 + i * 0.15, type: "spring", stiffness: 200, damping: 15, opacity: { delay: 1.15 + i * 0.15, duration: 0.2 } },
    }),
  },
  // Las ramas entran desde su borde, apenas giradas (y sus flores se abren).
  branch: {
    hidden: ({ dir }: Cue) => ({ opacity: 0, x: `${dir * 18}%`, rotate: dir * 6 }),
    shown: ({ i }: Cue) => ({ opacity: 1, x: "0%", rotate: 0, transition: { delay: 0.6 + i * 0.12, duration: 1.4, ease: EASE } }),
  },
};

function PieceView({ piece, state }: { piece: Piece; state: Phase }) {
  const cue: Cue = { i: piece.order, dir: piece.id.endsWith("Right") ? 1 : -1 };
  return (
    <motion.div
      className={cx(styles.piece, styles[piece.kind], styles[piece.id])}
      variants={enter[piece.kind]}
      custom={cue}
      initial="hidden"
      animate={state}
    >
      {/* Movimiento propio en reposo (las ramas y las palmeras se mecen). */}
      <div className={styles.idle}>
        <svg viewBox={piece.viewBox} preserveAspectRatio={piece.fit} aria-hidden="true" focusable="false">
          {piece.art}
        </svg>
      </div>
    </motion.div>
  );
}

const lerp = (a: number, b: number, t: number) => a * (1 - t) + b * t;

/** Cuánto sigue al cursor cada plano (px) y cuánto sube con el scroll. */
const DEPTH: Record<Depth, { mouse: number; scroll: string }> = {
  far: { mouse: 6, scroll: "-3vh" },
  mid: { mouse: 14, scroll: "-7vh" },
  near: { mouse: 26, scroll: "-14vh" },
};

function Plane({
  depth,
  progress,
  planeRef,
  children,
}: {
  depth: Depth;
  progress: MotionValue<number>;
  planeRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const y = useTransform(progress, [0, 1], ["0vh", DEPTH[depth].scroll]);
  return (
    <motion.div className={styles.plane} style={{ y }}>
      <div ref={planeRef} className={styles.plane}>
        {children}
      </div>
    </motion.div>
  );
}

type HeroDecorProps = {
  state: Phase;
  /** Progreso del scroll del inicio (0 → 1 mientras se aleja). */
  progress: MotionValue<number>;
  className?: string;
};

export default function HeroDecor({ state, progress, className }: HeroDecorProps) {
  const far = useRef<HTMLDivElement>(null);
  const mid = useRef<HTMLDivElement>(null);
  const near = useRef<HTMLDivElement>(null);

  // Parallax con el cursor: cada plano se desplaza según su profundidad.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const planes: Array<[HTMLDivElement | null, number]> = [
      [far.current, DEPTH.far.mouse],
      [mid.current, DEPTH.mid.mouse],
      [near.current, DEPTH.near.mouse],
    ];
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId: number | null = null;

    const render = () => {
      current.x = lerp(current.x, target.x, 0.07);
      current.y = lerp(current.y, target.y, 0.07);
      for (const [plane, amount] of planes) {
        if (plane) gsap.set(plane, { x: current.x * amount, y: current.y * amount });
      }
      const moving = Math.abs(current.x - target.x) > 0.001 || Math.abs(current.y - target.y) > 0.001;
      rafId = moving ? requestAnimationFrame(render) : null;
    };

    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * -2;
      target.y = (e.clientY / window.innerHeight - 0.5) * -2;
      if (rafId === null) rafId = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const refs: Record<Depth, RefObject<HTMLDivElement | null>> = { far, mid, near };

  return (
    <div className={cx(styles.decor, className)} aria-hidden="true">
      {(["far", "mid", "near"] as const).map((depth) => (
        <Plane key={depth} depth={depth} progress={progress} planeRef={refs[depth]}>
          {PIECES.filter((piece) => piece.depth === depth).map((piece) => (
            <PieceView key={piece.id} piece={piece} state={state} />
          ))}
        </Plane>
      ))}
    </div>
  );
}
