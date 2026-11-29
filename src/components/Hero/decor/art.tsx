"use client";

import { useId } from "react";
import { motion, type Variants } from "motion/react";

/*
 * Naturaleza japonesa alrededor del logo:
 *  - ramas de sakura en primer plano, con el trazo café del conejo del manual;
 *  - árboles de sakura pintados suaves, sin contorno (más naturales);
 *  - un paisaje lejano: el monte Fuji, colinas, una pagoda y bruma.
 */

export const BR = "#4f3127";

const ink = (width = 4) =>
  ({ stroke: BR, strokeWidth: width, strokeLinejoin: "round", strokeLinecap: "round" }) as const;

// ── Ramas de sakura ────────────────────────────────────────────────────

const PETAL = "M0 0 C-9 -6 -10 -18 -4 -24 L0 -20 L4 -24 C10 -18 9 -6 0 0 Z";
const PETAL_ANGLES = [0, 72, 144, 216, 288];
// Redondeados: así el servidor y el navegador generan exactamente el mismo SVG.
const STAMENS = PETAL_ANGLES.map((a) => {
  const rad = (a * Math.PI) / 180;
  return [Math.round(Math.cos(rad) * 900) / 100, Math.round(Math.sin(rad) * 900) / 100] as const;
});

/** Las flores se abren una tras otra cuando entra la rama. */
const bloom: Variants = {
  hidden: { scale: 0, opacity: 0, rotate: -40 },
  shown: (i: number) => ({
    scale: 1,
    opacity: 1,
    rotate: 0,
    transition: { delay: 1 + i * 0.07, type: "spring", stiffness: 280, damping: 13, opacity: { delay: 1 + i * 0.07, duration: 0.15 } },
  }),
};

function Blossom({ x, y, r, turn, i }: { x: number; y: number; r: number; turn: number; i: number }) {
  const s = r / 24;
  return (
    <motion.g variants={bloom} custom={i}>
      <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
        {PETAL_ANGLES.map((a) => (
          <path key={a} d={PETAL} transform={`rotate(${a})`} fill="#f9cbd6" stroke={BR} strokeWidth={Math.round((1.8 / s) * 100) / 100} strokeLinejoin="round" />
        ))}
        <circle r={5.5} fill="#ec8fa6" />
        {STAMENS.map(([sx, sy]) => (
          <circle key={`${sx}-${sy}`} cx={sx} cy={sy} r={1.6} fill="#c4577a" />
        ))}
      </g>
    </motion.g>
  );
}

const BLOSSOMS: Array<[number, number, number, number]> = [
  [178, 12, 21, 10],
  [100, 12, 17, 40],
  [150, 42, 18, -20],
  [252, 156, 19, 25],
  [229, 128, 14, 60],
  [298, 110, 20, -5],
  [346, 122, 15, 30],
  [44, 40, 15, 15],
  [202, 74, 17, -35],
  [128, 62, 13, 50],
];

/**
 * Rama de sakura que entra desde el borde izquierdo (se espeja para el derecho).
 * El punto de agarre está en (0, 40) de su dibujo de 360 × 200.
 */
export function SakuraBranch() {
  return (
    <g>
      <path
        d="M-12 30 C60 28 130 46 200 80 C250 104 300 118 352 124 C300 129 250 119 196 97 C130 67 60 57 -12 58 Z"
        fill="#7a4b30"
        {...ink(3)}
      />
      <path d="M116 54 C128 32 150 16 178 8 C156 22 140 36 128 60 Z" fill="#7a4b30" {...ink(2.5)} />
      <path d="M206 90 C214 118 230 140 254 156 C228 147 212 127 197 96 Z" fill="#7a4b30" {...ink(2.5)} />
      <path d="M56 44 C64 26 80 14 100 8 C86 20 74 32 66 47 Z" fill="#7a4b30" {...ink(2.5)} />
      {/* Brotes */}
      <g fill="#f3a9bb" {...ink(1.6)}>
        <ellipse cx={318} cy={104} rx={5} ry={7} transform="rotate(-30 318 104)" />
        <ellipse cx={168} cy={30} rx={4.5} ry={6.5} transform="rotate(20 168 30)" />
        <ellipse cx={240} cy={146} rx={4.5} ry={6.5} transform="rotate(50 240 146)" />
      </g>
      {BLOSSOMS.map(([x, y, r, turn], i) => (
        <Blossom key={`${x}-${y}`} x={x} y={y} r={r} turn={turn} i={i} />
      ))}
    </g>
  );
}

// ── Árboles de sakura (pintados) ───────────────────────────────────────

/** Generador con semilla: el mismo dibujo en el servidor y en el navegador. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Rosas de la copa, de la sombra a la luz. */
const CANOPY = ["#e48ca5", "#efa8bb", "#f7c6d3", "#fde3ea"];

/** Grupos de flores de la copa: centro, dispersión, cantidad y radio base (dibujo de 220 × 800). */
const CLUSTERS: Array<[number, number, number, number, number]> = [
  [118, 78, 66, 12, 36],
  [168, 146, 36, 7, 28],
  [54, 150, 42, 7, 30],
  [104, 206, 48, 7, 30],
  [150, 290, 36, 7, 27],
  [42, 256, 30, 6, 25],
  [96, 372, 38, 6, 25],
  [140, 468, 30, 6, 23],
  [38, 432, 26, 5, 21],
];

function canopy(seed: number) {
  const rand = seeded(seed);
  const blobs: Array<{ x: number; y: number; r: number; shade: number }> = [];
  for (const [cx, cy, spread, count, base] of CLUSTERS) {
    for (let i = 0; i < count; i++) {
      const r = base * (0.7 + rand() * 0.6);
      // Nunca pasa del borde derecho del dibujo (x = 214): así no llega al logo.
      const x = Math.min(cx + (rand() - 0.5) * 2 * spread, 214 - r);
      const y = cy + (rand() - 0.5) * spread * 1.2;
      // Abajo y a la derecha, más sombra; arriba a la izquierda, más luz.
      const light = (cy - y) / spread + (cx - x) / (spread * 2) + rand() * 0.8;
      const shade = light > 0.75 ? 2 : light > 0.05 ? 1 : 0;
      blobs.push({ x: r1(x), y: r1(y), r: r1(r), shade });
    }
  }
  blobs.sort((a, b) => a.shade - b.shade);
  const sparkles = CLUSTERS.flatMap(([cx, cy, spread]) =>
    Array.from({ length: 4 }, () => ({ x: r1(Math.min(cx + (rand() - 0.5) * spread * 1.6, 208)), y: r1(cy + (rand() - 0.6) * spread), r: r1(2 + rand() * 2.5) })),
  );
  return { blobs, sparkles };
}

const TREE_LEFT = canopy(11);
const TREE_RIGHT = canopy(29);

/**
 * Árbol de sakura que sube por el borde izquierdo (dibujo de 220 × 800). La
 * copa nunca pasa de x = 210, así no tapa el logo.
 */
export function SakuraTree({ variant = "left" }: { variant?: "left" | "right" }) {
  const { blobs, sparkles } = variant === "left" ? TREE_LEFT : TREE_RIGHT;
  return (
    <g>
      {/* Tronco y ramas */}
      <g fill="#6e4a3a">
        <path d="M40 800 C46 700 58 600 62 500 C66 400 70 300 78 200 C82 150 92 110 110 80 C100 120 96 160 94 210 C90 310 88 410 86 510 C84 610 80 710 78 800 Z" />
        <path d="M84 520 C104 500 126 484 150 472 C130 490 110 506 88 530 Z" />
        <path d="M88 330 C110 312 138 296 168 284 C142 304 118 322 92 342 Z" />
        <path d="M92 200 C120 170 152 146 196 128 C160 152 128 176 96 214 Z" />
        <path d="M74 270 C58 258 40 250 20 246 C40 256 56 266 72 282 Z" />
      </g>
      <path d="M70 780 C72 660 76 560 78 470 M74 380 C76 320 80 260 86 210" fill="none" stroke="#8f6450" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      {/* Copa */}
      {blobs.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={CANOPY[b.shade]} fillOpacity={0.93} />
      ))}
      {sparkles.map((s, i) => (
        <circle key={`s${i}`} cx={s.x} cy={s.y} r={s.r} fill={CANOPY[3]} />
      ))}
    </g>
  );
}

// ── Paisaje lejano ─────────────────────────────────────────────────────

/** Pagoda de cinco pisos (bermellón), con la base en (x, y). */
function Pagoda({ x, y }: { x: number; y: number }) {
  const tiers = [0, 1, 2, 3, 4];
  return (
    <g opacity={0.85}>
      <line x1={x} y1={y - 120} x2={x} y2={y - 98} stroke="#7a4b3e" strokeWidth={2.5} />
      {tiers.map((i) => {
        const w = 64 - i * 9;
        const top = y - 16 - i * 19;
        return (
          <g key={i}>
            <rect x={x - w * 0.28} y={top} width={w * 0.56} height={14} fill="#c8644f" />
            <path d={`M${x - w / 2} ${top} Q${x} ${top - 9} ${x + w / 2} ${top} L${x + w / 2 - 5} ${top + 4} L${x - w / 2 + 5} ${top + 4} Z`} fill="#7a4b3e" />
          </g>
        );
      })}
      <rect x={x - 20} y={y - 3} width={40} height={4} fill="#7a4b3e" />
    </g>
  );
}

/** Monte Fuji con nieve, colinas con cerezos, una pagoda y bruma. Dibujo de 1600 × 400. */
export function Landscape() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const fuji = `fuji-${id}`;
  const hill = `hill-${id}`;
  const mist = `mist-${id}`;
  const farTrees: Array<[number, number, number]> = [
    [110, 268, 18],
    [150, 262, 14],
    [190, 270, 12],
    [430, 322, 16],
    [470, 330, 12],
    [1490, 262, 18],
    [1450, 268, 14],
    [1410, 274, 12],
    [1170, 326, 16],
    [1130, 334, 12],
  ];
  return (
    <g>
      <defs>
        <linearGradient id={fuji} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9c9e6" />
          <stop offset="1" stopColor="#e6ecf6" />
        </linearGradient>
        <linearGradient id={hill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c7d9cf" />
          <stop offset="1" stopColor="#eef3ec" />
        </linearGradient>
        <filter id={mist} x="-10%" y="-60%" width="120%" height="220%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      {/* Monte Fuji */}
      <path d="M420 400 C560 330 690 200 770 124 L800 117 L830 124 C910 200 1040 330 1180 400 Z" fill={`url(#${fuji})`} />
      <path
        d="M770 124 L800 117 L830 124 C846 139 860 152 873 166 L856 173 L839 161 L823 177 L806 163 L790 179 L774 164 L757 173 L742 165 C752 152 762 138 770 124 Z"
        fill="#ffffff"
        opacity={0.95}
      />

      {/* Colinas a los lados */}
      <path d="M0 400 L0 300 C120 250 260 270 380 310 C460 335 520 362 560 400 Z" fill={`url(#${hill})`} />
      <path d="M1600 400 L1600 290 C1480 250 1340 270 1210 315 C1130 340 1080 365 1040 400 Z" fill={`url(#${hill})`} />

      {/* Cerezos lejanos sobre las colinas */}
      {farTrees.map(([tx, ty, tr]) => (
        <g key={`${tx}-${ty}`} opacity={0.85}>
          <circle cx={tx} cy={ty} r={tr} fill="#f3b8c8" />
          <circle cx={tx - tr * 0.4} cy={ty - tr * 0.3} r={tr * 0.6} fill="#fbd9e2" />
        </g>
      ))}

      <Pagoda x={300} y={300} />

      {/* Bruma */}
      <g filter={`url(#${mist})`} fill="#ffffff">
        <ellipse cx={800} cy={336} rx={430} ry={22} opacity={0.6} />
        <ellipse cx={470} cy={366} rx={300} ry={16} opacity={0.5} />
        <ellipse cx={1140} cy={356} rx={320} ry={18} opacity={0.5} />
      </g>
    </g>
  );
}
