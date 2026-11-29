"use client";

import { useId } from "react";
import { motion, type Variants } from "motion/react";

/*
 * Okinawa alrededor del logo:
 *  - al fondo, el mar turquesa con islas, un castillo rojo al estilo Shuri y una
 *    sabani (la barca de vela tradicional);
 *  - a los costados, palmeras pintadas suaves, sin contorno;
 *  - en primer plano, ramas de hibisco (akabanaa) y una pareja de shisa, con el
 *    trazo café del conejo del manual.
 */

export const BR = "#4f3127";

const ink = (width = 4) =>
  ({ stroke: BR, strokeWidth: width, strokeLinejoin: "round", strokeLinecap: "round" }) as const;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Las flores se abren una tras otra cuando entra la rama. */
const bloom: Variants = {
  hidden: { scale: 0, opacity: 0, rotate: -40 },
  shown: (i: number) => ({
    scale: 1,
    opacity: 1,
    rotate: 0,
    transition: { delay: 1 + i * 0.12, type: "spring", stiffness: 260, damping: 13, opacity: { delay: 1 + i * 0.12, duration: 0.15 } },
  }),
};

// ── Hibisco ────────────────────────────────────────────────────────────

const PETAL = "M0 0 C-16 -6 -22 -26 -10 -36 C-4 -40 4 -40 10 -36 C22 -26 16 -6 0 0 Z";

/** Flor de hibisco: cinco pétalos anchos, centro oscuro y el estambre largo con polen. */
function Hibiscus({ x, y, size, turn, color, i }: { x: number; y: number; size: number; turn: number; color: string; i: number }) {
  const s = size / 40;
  const stroke = Math.round((2 / s) * 100) / 100;
  return (
    <motion.g variants={bloom} custom={i}>
      <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={PETAL} transform={`rotate(${a})`} fill={color} stroke={BR} strokeWidth={stroke} strokeLinejoin="round" />
        ))}
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={`v${a}`} d="M0 -6 L0 -26" transform={`rotate(${a})`} stroke="#fff" strokeOpacity={0.35} strokeWidth={2.5} strokeLinecap="round" />
        ))}
        <circle r={9} fill="#9e1f3a" />
        <path d="M0 0 L22 -30" stroke="#f3d27a" strokeWidth={3.5} strokeLinecap="round" />
        <circle cx={22} cy={-30} r={3} fill="#e23d4d" />
        <circle cx={18} cy={-25} r={2.2} fill="#f6c94c" />
        <circle cx={14} cy={-19} r={2.2} fill="#f6c94c" />
      </g>
    </motion.g>
  );
}

const LEAF = "M0 0 C10 -11 32 -12 46 0 C32 12 10 11 0 0 Z";

function Leaf({ x, y, turn, size }: { x: number; y: number; turn: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <path d={LEAF} fill="#6fae7e" stroke={BR} strokeWidth={2.5 / size} strokeLinejoin="round" />
      <path d="M4 0 H40" stroke="#4f8a5e" strokeWidth={2 / size} strokeLinecap="round" />
    </g>
  );
}

const LEAVES: Array<[number, number, number, number]> = [
  [60, 40, -32, 1],
  [118, 52, 38, 1.1],
  [150, 62, -58, 0.95],
  [214, 88, 34, 1.05],
  [252, 98, -36, 0.9],
  [312, 112, 26, 0.85],
  [32, 46, 50, 0.8],
];

/**
 * Rama de hibisco que entra desde el borde izquierdo (se espeja para el derecho).
 * El punto de agarre está en (0, 40) de su dibujo de 380 × 180.
 */
export function HibiscusBranch() {
  return (
    <g>
      <path
        d="M-12 34 C60 34 130 50 200 78 C250 98 300 110 352 116 C300 121 250 112 196 92 C130 66 60 52 -12 50 Z"
        fill="#6b5a3a"
        {...ink(3)}
      />
      {LEAVES.map(([x, y, turn, size]) => (
        <Leaf key={`${x}-${y}`} x={x} y={y} turn={turn} size={size} />
      ))}
      {/* Pimpollo */}
      <g transform="translate(338 106) rotate(-20)">
        <path d="M0 0 C-6 -10 -4 -22 4 -26 C10 -20 10 -8 0 0 Z" fill="#e8505b" {...ink(2)} />
        <path d="M-4 -2 C-2 4 4 4 6 -2" fill="#6fae7e" {...ink(2)} />
      </g>
      <Hibiscus x={182} y={44} size={34} turn={-12} color="#e8505b" i={0} />
      <Hibiscus x={292} y={94} size={28} turn={24} color="#f2707f" i={1} />
      <Hibiscus x={86} y={72} size={24} turn={-40} color="#ee5f86" i={2} />
    </g>
  );
}

// ── Palmeras (pintadas) ────────────────────────────────────────────────

/** Una hoja de palmera: nervio que se curva hacia abajo y folíolos a los lados. */
function frond(length: number, droop: number) {
  const points: Array<[number, number]> = [];
  for (let t = 0; t <= 1.001; t += 0.1) {
    points.push([r1(length * t), r1(droop * t * t)]);
  }
  const spine = `M0 0 Q${r1(length * 0.55)} ${r1(-droop * 0.25)} ${r1(length)} ${r1(droop)}`;
  const leaflets: string[] = [];
  for (let k = 1; k < points.length - 1; k++) {
    const [px, py] = points[k];
    const reach = r1(26 * (1 - k / points.length) + 8);
    leaflets.push(`M${px} ${py} l${r1(-reach * 0.45)} ${r1(-reach)} M${px} ${py} l${r1(-reach * 0.45)} ${r1(reach)}`);
  }
  return { spine, leaflets: leaflets.join(" ") };
}

/** Hojas de la copa: ángulo y largo (las de la derecha, más cortas: no pasan de x = 214). */
const FRONDS: Array<[number, number, number]> = [
  [-168, 112, 34],
  [-140, 104, 40],
  [-112, 86, 30],
  [-84, 78, 24],
  [-52, 82, 30],
  [-22, 84, 36],
  [8, 78, 42],
  [34, 70, 40],
  [150, 96, 46],
];
const PALM = FRONDS.map(([turn, length, droop]) => ({ turn, ...frond(length, droop) }));
const CROWN = { x: 130, y: 170 };

/** Palmera que sube por el borde izquierdo (dibujo de 220 × 800). */
export function PalmTree() {
  return (
    <g>
      {/* Tronco con anillos */}
      <path
        d="M46 800 C50 650 68 480 94 330 C106 262 116 212 124 172 L138 176 C130 214 122 266 112 336 C88 486 76 652 76 800 Z"
        fill="#9c7656"
      />
      <g stroke="#7a5a40" strokeWidth={3} strokeLinecap="round" opacity={0.75}>
        {[760, 700, 640, 580, 520, 460, 400, 345, 295, 250, 210].map((y, k) => {
          const t = k / 10;
          const cx = 62 + t * 62;
          return <path key={y} d={`M${r1(cx - 13)} ${y} q13 6 ${26 - t * 6} 0`} fill="none" />;
        })}
      </g>
      {/* Hojas */}
      {PALM.map(({ turn, spine, leaflets }) => (
        <g key={turn} transform={`translate(${CROWN.x} ${CROWN.y}) rotate(${turn})`}>
          <path d={leaflets} stroke="#5fa678" strokeWidth={5} strokeLinecap="round" fill="none" />
          <path d={spine} stroke="#3f7d58" strokeWidth={4.5} strokeLinecap="round" fill="none" />
        </g>
      ))}
      {/* Cocos */}
      <circle cx={122} cy={184} r={10} fill="#8a6a3c" />
      <circle cx={138} cy={188} r={10} fill="#7c5e34" />
      <circle cx={129} cy={198} r={9} fill="#94733f" />
    </g>
  );
}

// ── Shisa ──────────────────────────────────────────────────────────────

/**
 * Shisa sobre su base de piedra de coral, mirando a la derecha. La pareja
 * tradicional: uno con la boca abierta (espanta lo malo) y otro cerrada
 * (guarda lo bueno). Dibujo de 140 × 165, con la base en y = 0.
 */
export function Shisa({ open = false }: { open?: boolean }) {
  const mane: Array<[number, number]> = [100, 135, 170, 205, 240, 275, 310].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return [r1(12 + 19 * Math.cos(rad)), r1(-44 + 19 * Math.sin(rad))];
  });
  return (
    <g>
      {/* Base de piedra de coral */}
      <rect x={-56} y={0} width={112} height={36} rx={4} fill="#e6dece" {...ink(3)} />
      <path d="M-56 18 H-14 M10 18 H56 M-14 0 V18 M10 18 V36 M30 0 V18 M-34 18 V36" fill="none" stroke={BR} strokeWidth={2} strokeOpacity={0.55} />
      <rect x={-62} y={-7} width={124} height={10} rx={3} fill="#d7ccb5" {...ink(3)} />
      {/* Shisa */}
      <g transform="translate(0 -7) scale(1.65)">
        <path d="M-18 -14 C-34 -18 -36 -40 -24 -46 C-26 -36 -18 -30 -12 -26 Z" fill="#b9553a" {...ink(2.2)} />
        <path d="M-22 0 C-24 -22 -12 -34 4 -34 C18 -34 24 -20 22 0 Z" fill="#df8458" {...ink(2.4)} />
        <rect x={8} y={-17} width={11} height={17} rx={4} fill="#df8458" {...ink(2.2)} />
        {mane.map(([mx, my]) => (
          <circle key={`${mx}-${my}`} cx={mx} cy={my} r={7.5} fill="#b9553a" {...ink(2)} />
        ))}
        <circle cx={12} cy={-44} r={16} fill="#df8458" {...ink(2.4)} />
        <path d="M2 -57 L5 -67 L12 -59 Z" fill="#df8458" {...ink(2)} />
        <circle cx={16} cy={-48} r={2.8} fill={BR} />
        <path d="M11 -54 L20 -52" stroke={BR} strokeWidth={1.8} strokeLinecap="round" />
        <ellipse cx={24} cy={-40} rx={6.5} ry={5} fill="#f0b48a" {...ink(2)} />
        {open ? (
          <g>
            <path d="M11 -34 Q20 -20 30 -34 Z" fill="#8a2f2a" {...ink(2)} />
            <path d="M15 -34 L16 -30 L18 -34 M23 -34 L24 -30 L26 -34" fill="#fffaf0" />
          </g>
        ) : (
          <path d="M13 -33 Q20 -28 28 -33" fill="none" {...ink(2)} />
        )}
        <circle cx={9} cy={-38} r={3.5} fill="#f2b7a9" />
      </g>
    </g>
  );
}

// ── Mar de Okinawa ─────────────────────────────────────────────────────

/** Castillo al estilo Shuri: salón rojo con techo curvo de tejas. */
function Castle({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 34} y={y - 4} width={68} height={6} fill="#e9dcc4" />
      <rect x={x - 26} y={y - 20} width={52} height={17} fill="#c8483a" />
      <g fill="#f2c14e">
        <rect x={x - 22} y={y - 17} width={4} height={10} />
        <rect x={x - 10} y={y - 17} width={4} height={10} />
        <rect x={x + 6} y={y - 17} width={4} height={10} />
        <rect x={x + 18} y={y - 17} width={4} height={10} />
      </g>
      <path d={`M${x - 36} ${y - 19} Q${x} ${y - 38} ${x + 36} ${y - 19} L${x + 30} ${y - 15} L${x - 30} ${y - 15} Z`} fill="#9c3b30" />
      <path d={`M${x - 20} ${y - 31} Q${x} ${y - 44} ${x + 20} ${y - 31} L${x + 16} ${y - 28} L${x - 16} ${y - 28} Z`} fill="#9c3b30" />
      <path d={`M${x - 14} ${y - 35} Q${x} ${y - 42} ${x + 14} ${y - 35}`} stroke="#fbefe2" strokeWidth={2} fill="none" />
    </g>
  );
}

/** Sabani: la barca de vela tradicional de Okinawa. */
function Sabani({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x - 24} ${y} L${x + 26} ${y} L${x + 18} ${y + 7} L${x - 18} ${y + 7} Z`} fill="#8a5a3e" />
      <line x1={x} y1={y} x2={x} y2={y - 36} stroke="#7a4b30" strokeWidth={2} />
      <path d={`M${x + 1} ${y - 34} L${x + 22} ${y - 6} L${x + 1} ${y - 6} Z`} fill="#fffaf0" />
      <path d={`M${x - 1} ${y - 30} L${x - 16} ${y - 6} L${x - 1} ${y - 6} Z`} fill="#f6e6c8" />
    </g>
  );
}

/** Mar turquesa con islas, castillo, sabani, olas y destellos. Dibujo de 1600 × 400 (horizonte en y = 165). */
export function Seascape() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const sea = `sea-${id}`;
  const isle = `isle-${id}`;
  const waves: Array<[number, number, number]> = [
    [520, 200, 50],
    [700, 186, 40],
    [930, 194, 46],
    [1110, 206, 54],
    [620, 228, 60],
    [880, 236, 58],
    [1040, 252, 64],
    [460, 252, 62],
    [760, 268, 70],
  ];
  const glints: Array<[number, number]> = [
    [790, 178],
    [826, 190],
    [760, 196],
    [850, 208],
    [800, 214],
  ];
  return (
    <g>
      <defs>
        <linearGradient id={sea} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7ccfd4" />
          <stop offset="0.35" stopColor="#a6dfdc" />
          <stop offset="0.75" stopColor="#dff2ec" />
          <stop offset="1" stopColor="#f3efe1" />
        </linearGradient>
        <linearGradient id={isle} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8db7a2" />
          <stop offset="1" stopColor="#b7d3c4" />
        </linearGradient>
      </defs>

      {/* Mar */}
      <rect x={0} y={165} width={1600} height={235} fill={`url(#${sea})`} />
      <rect x={0} y={164} width={1600} height={2} fill="#ffffff" opacity={0.7} />

      {/* Islas en el horizonte */}
      <path d="M430 166 C470 146 520 128 568 128 C620 128 668 146 720 166 Z" fill={`url(#${isle})`} />
      <path d="M930 166 C980 150 1030 136 1082 138 C1130 140 1174 152 1220 166 Z" fill={`url(#${isle})`} />
      <path d="M758 166 C772 158 790 156 806 166 Z" fill={`url(#${isle})`} opacity={0.8} />
      <path d="M250 166 C280 158 316 156 350 166 Z" fill={`url(#${isle})`} opacity={0.6} />
      <path d="M1300 166 C1330 156 1370 156 1400 166 Z" fill={`url(#${isle})`} opacity={0.6} />
      <Castle x={1078} y={140} />

      {/* Olas y destellos */}
      <g stroke="#ffffff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.65}>
        {waves.map(([wx, wy, ww]) => (
          <path key={`${wx}-${wy}`} d={`M${wx} ${wy} q${ww / 4} -6 ${ww / 2} 0 t${ww / 2} 0`} />
        ))}
      </g>
      <g fill="#ffffff">
        {glints.map(([gx, gy]) => (
          <path key={`${gx}-${gy}`} d={`M${gx} ${gy - 5} L${gx + 1.5} ${gy - 1.5} L${gx + 5} ${gy} L${gx + 1.5} ${gy + 1.5} L${gx} ${gy + 5} L${gx - 1.5} ${gy + 1.5} L${gx - 5} ${gy} L${gx - 1.5} ${gy - 1.5} Z`} />
        ))}
      </g>

      <Sabani x={892} y={206} />
    </g>
  );
}
