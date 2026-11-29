import { heartPath } from "@/components/brand/paths";
import styles from "./stickers.module.scss";

/*
 * Dibujos de los stickers de la cafetería (los mismos de la casita), cada uno
 * con su propio origen (0, 0). El trazo café es el del conejo del manual.
 */

export const BR = "#4f3127";
const CREAM = "#fbf8ef";
const BLUSH = "#f2b7a9";
const BLUE = "#d8eaf9";
const WOOD = "#c98f5a";
const WOOD_DARK = "#a9733f";

/** Trazo café de la marca, con puntas redondeadas. */
const ink = (width = 4) =>
  ({ stroke: BR, strokeWidth: width, strokeLinejoin: "round", strokeLinecap: "round" }) as const;

/** Ventana con una rama de sakura. Origen: esquina superior izquierda del marco. */
export function SakuraWindow() {
  const blossoms: Array<[number, number, number]> = [
    [22, 64, 6],
    [33, 56, 5],
    [50, 47, 6.5],
    [45, 31, 5.5],
    [66, 38, 6],
    [79, 27, 6.5],
    [94, 19, 5.5],
    [90, 36, 5],
  ];
  return (
    <g>
      <rect x={0} y={0} width={112} height={96} rx={6} fill={WOOD} {...ink()} />
      <rect x={9} y={9} width={94} height={78} rx={2} fill={BLUE} />
      <ellipse cx={30} cy={24} rx={13} ry={5} fill="#ffffff" opacity={0.85} />
      <path d="M9 74 C30 62 44 52 60 42 S88 24 103 18" fill="none" stroke="#8a5a36" strokeWidth={4} strokeLinecap="round" />
      <path d="M46 52 C50 44 50 38 46 30 M68 38 C74 34 78 30 80 26" fill="none" stroke="#8a5a36" strokeWidth={3} strokeLinecap="round" />
      {blossoms.map(([bx, by, r]) => (
        <g key={`${bx}-${by}`}>
          <circle cx={bx} cy={by} r={r} fill="#f6c3cf" />
          <circle cx={bx} cy={by} r={r * 0.35} fill="#e8879f" />
        </g>
      ))}
      <path d="M56 9 V87 M9 48 H103" stroke={WOOD} strokeWidth={5} />
      <rect x={9} y={9} width={94} height={78} rx={2} fill="none" stroke={BR} strokeWidth={2.5} />
      <rect x={-8} y={92} width={128} height={11} rx={3} fill="#b97f4a" {...ink(3)} />
    </g>
  );
}

/** Reloj con orejitas de conejo. Origen: arriba a la izquierda. */
export function BunnyClock() {
  return (
    <g>
      <ellipse cx={13} cy={4} rx={5} ry={11} fill={CREAM} {...ink(3)} />
      <ellipse cx={31} cy={3} rx={5} ry={11} fill={CREAM} {...ink(3)} />
      <circle cx={22} cy={25} r={20} fill={CREAM} {...ink()} />
      <circle cx={22} cy={25} r={14} fill="none" stroke={BLUSH} strokeWidth={3} />
      <path d="M22 25 V14 M22 25 L30 29" fill="none" {...ink(3)} />
      <circle cx={22} cy={25} r={2.6} fill={BR} />
    </g>
  );
}

/** Repisa con botellas de Calpis, lata de té y frasco de karintou. Origen: la tabla. */
export function Shelf() {
  const dots: Array<[number, number]> = [
    [5, 8],
    [14, 14],
    [6, 22],
    [15, 29],
    [8, 36],
  ];
  const bottle = (bx: number, h: number) => (
    <g>
      <rect x={bx} y={-h} width={22} height={h} rx={7} fill="#fffdf6" {...ink(3)} />
      <rect x={bx + 5} y={-h - 10} width={12} height={12} rx={3} fill="#fffdf6" {...ink(3)} />
      <rect x={bx + 4} y={-h - 16} width={14} height={7} rx={2} fill="#7fb2e3" {...ink(2.5)} />
      {dots.map(([dx, dy]) => (dy < h - 4 ? <circle key={`${dx}-${dy}`} cx={bx + dx + 1} cy={-h + dy + 2} r={2.6} fill="#7fb2e3" /> : null))}
    </g>
  );
  return (
    <g>
      <path d="M14 9 V24 L28 9 Z M124 9 V24 L110 9 Z" fill="#b97f4a" {...ink(2.5)} />
      {bottle(8, 44)}
      {bottle(35, 38)}
      <rect x={64} y={-32} width={25} height={32} rx={3} fill="#fae6b6" {...ink(3)} />
      <rect x={62} y={-37} width={29} height={7} rx={2} fill={WOOD} {...ink(2.5)} />
      <circle cx={76.5} cy={-15} r={6.5} fill="#9cc48a" {...ink(2)} />
      <rect x={97} y={-36} width={32} height={36} rx={9} fill="#eef6fd" {...ink(3)} />
      <rect x={99} y={-43} width={28} height={8} rx={2} fill={WOOD} {...ink(2.5)} />
      <path d="M103 -8 L111 -22 M110 -5 L121 -18 M105 -20 L116 -30 M115 -9 L123 -26" stroke="#c98a4a" strokeWidth={4} strokeLinecap="round" />
      <rect x={0} y={0} width={140} height={10} rx={2} fill={WOOD} {...ink(3)} />
    </g>
  );
}

const MENU = ["メロンパン", "アンダギー", "かりんとう", "カルピス"];

/** Tablillas de madera con el menú escrito en vertical. Origen: arriba a la izquierda. */
export function MenuBoards() {
  return (
    <g>
      <rect x={-6} y={-12} width={138} height={7} rx={3} fill="#b97f4a" {...ink(2.5)} />
      {MENU.map((word, i) => {
        const bx = i * 33;
        return (
          <g key={word}>
            <line x1={bx + 13.5} y1={-6} x2={bx + 13.5} y2={2} {...ink(2.5)} />
            <rect x={bx} y={0} width={27} height={110} rx={4} fill="#f6dcae" {...ink(3)} />
            {[...word].map((ch, j) => {
              const baseline = 27 + j * 19;
              return ch === "ー" ? (
                <line key={j} x1={bx + 13.5} y1={baseline - 14} x2={bx + 13.5} y2={baseline - 1} stroke={BR} strokeWidth={2.6} strokeLinecap="round" />
              ) : (
                <text key={j} x={bx + 13.5} y={baseline} className={styles.ja} fontSize={17} textAnchor="middle" fill={BR}>
                  {ch}
                </text>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

/** Cuadrito del mar de Okinawa. Origen: arriba a la izquierda. */
export function OkinawaPrint() {
  return (
    <g>
      <rect x={0} y={0} width={64} height={50} rx={4} fill={WOOD} {...ink(3.5)} />
      <rect x={6} y={6} width={52} height={38} fill={BLUE} />
      <circle cx={45} cy={18} r={7} fill="#f6c26b" />
      <path d="M13 31 Q22 19 33 31 Z" fill="#8fbf7a" stroke={BR} strokeWidth={2} />
      <path d="M6 31 Q16 27 26 31 T46 31 T58 31 V44 H6 Z" fill="#7fb2e3" />
      <rect x={6} y={6} width={52} height={38} fill="none" stroke={BR} strokeWidth={2.5} />
    </g>
  );
}

function MeronPan({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x - 21} ${y} C${x - 21} ${y - 27} ${x + 21} ${y - 27} ${x + 21} ${y} Q${x} ${y + 6} ${x - 21} ${y} Z`} fill="#f2cf7e" {...ink(3)} />
      <path
        d={`M${x - 13} ${y - 1} L${x - 3} ${y - 18} M${x - 2} ${y + 2} L${x + 9} ${y - 17} M${x + 13} ${y - 1} L${x + 3} ${y - 18} M${x + 2} ${y + 2} L${x - 9} ${y - 17}`}
        stroke="#d39a45"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </g>
  );
}

function Andagi({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y - 11} r={12} fill="#d9933f" {...ink(3)} />
      <path d={`M${x - 6} ${y - 18} Q${x} ${y - 22} ${x + 6} ${y - 18}`} fill="none" stroke="#f4d49a" strokeWidth={3} strokeLinecap="round" />
      <circle cx={x - 5} cy={y - 9} r={2} fill="#fff" opacity={0.4} />
    </g>
  );
}

/** Plato con meron pan y sata andagi. Origen: centro del plato. */
export function SweetsPlate() {
  return (
    <g>
      <ellipse cx={0} cy={4} rx={44} ry={13} fill={CREAM} {...ink(3)} />
      <ellipse cx={0} cy={3} rx={33} ry={8} fill="none" stroke={BLUE} strokeWidth={3} />
      <MeronPan x={-13} y={4} />
      <Andagi x={17} y={6} />
      <Andagi x={30} y={2} />
      <Andagi x={23} y={-14} />
    </g>
  );
}

/** Maneki-neko: el gato de la suerte. Origen: base. */
export function LuckyCat() {
  return (
    <g>
      <path d="M-17 0 C-19 -22 -12 -30 0 -30 C12 -30 19 -22 17 0 Q0 4 -17 0 Z" fill="#fffdf6" {...ink(3)} />
      <ellipse cx={2} cy={-12} rx={7} ry={9} fill="#f2c14e" {...ink(2.5)} />
      <ellipse cx={9} cy={-9} rx={5} ry={4} fill="#fffdf6" {...ink(2.5)} />
      <path d="M-13 -46 L-12 -60 L-3 -53 Z M13 -46 L12 -60 L3 -53 Z" fill="#fffdf6" {...ink(3)} />
      <circle cx={0} cy={-40} r={15} fill="#fffdf6" {...ink(3)} />
      <circle cx={6} cy={-46} r={5} fill="#e8a466" />
      <path d="M-8 -41 q3 -3 6 0 M2 -41 q3 -3 6 0" fill="none" {...ink(2.2)} />
      <path d="M-3 -35 q3 2.5 3 0 q0 2.5 3 0" fill="none" {...ink(1.8)} />
      <circle cx={-8} cy={-36} r={2.6} fill={BLUSH} />
      <circle cx={8} cy={-36} r={2.6} fill={BLUSH} />
      <path d="M-11 -27 Q0 -21 11 -27" fill="none" stroke="#e06a55" strokeWidth={5} strokeLinecap="round" />
      <circle cx={0} cy={-23} r={3.5} fill="#f2c14e" {...ink(2)} />
      <ellipse cx={-17} cy={-47} rx={6} ry={9} fill="#fffdf6" {...ink(3)} />
    </g>
  );
}

/** Vaso de Calpis con pajita. Origen: base del vaso. */
export function CalpisGlass() {
  const dots: Array<[number, number]> = [
    [-5, -36],
    [4, -30],
    [-3, -20],
    [6, -14],
    [-6, -8],
  ];
  return (
    <g>
      <line x1={3} y1={-44} x2={13} y2={-64} stroke={BR} strokeWidth={8} strokeLinecap="round" />
      <line x1={3} y1={-44} x2={13} y2={-64} stroke={BLUSH} strokeWidth={4} strokeLinecap="round" />
      <path d="M-11 -46 L11 -46 L9 -2 Q0 2 -9 -2 Z" fill="#fffdf6" {...ink(3.5)} />
      <ellipse cx={0} cy={-46} rx={11} ry={3.5} fill="#ffffff" {...ink(2.5)} />
      {dots.map(([dx, dy]) => (
        <circle key={`${dx}-${dy}`} cx={dx} cy={dy} r={2.6} fill="#7fb2e3" />
      ))}
    </g>
  );
}

/** Mesita baja (chabudai) con dorayaki y té verde humeante. Origen: centro de la mesa. */
export function TeaTable() {
  const cup = (cx: number, cy: number) => (
    <g>
      <path d={`M${cx - 9} ${cy - 18} L${cx + 9} ${cy - 18} L${cx + 7} ${cy} Q${cx} ${cy + 2} ${cx - 7} ${cy} Z`} fill="#a6cc93" {...ink(2.5)} />
      <ellipse cx={cx} cy={cy - 18} rx={9} ry={3.5} fill="#6d9e5c" {...ink(2)} />
      <path className={styles.steam} d={`M${cx - 2} ${cy - 25} q-5 -7 0 -14 q5 -7 0 -14`} fill="none" stroke={BR} strokeWidth={2.5} strokeLinecap="round" opacity={0.45} />
    </g>
  );
  return (
    <g>
      <rect x={-50} y={4} width={10} height={40} rx={3} fill={WOOD_DARK} {...ink(3)} />
      <rect x={40} y={4} width={10} height={40} rx={3} fill={WOOD_DARK} {...ink(3)} />
      <rect x={-31} y={22} width={10} height={42} rx={3} fill={WOOD_DARK} {...ink(3)} />
      <rect x={21} y={22} width={10} height={42} rx={3} fill={WOOD_DARK} {...ink(3)} />
      <ellipse cx={0} cy={9} rx={58} ry={29} fill={WOOD_DARK} {...ink()} />
      <ellipse cx={0} cy={0} rx={58} ry={29} fill="#d9a56c" {...ink()} />
      <ellipse cx={0} cy={0} rx={49} ry={24} fill="none" stroke="#c48e58" strokeWidth={2.5} />
      <ellipse cx={-20} cy={3} rx={19} ry={9.5} fill={CREAM} {...ink(2.5)} />
      <ellipse cx={-20} cy={-1} rx={14} ry={7} fill="#b8692b" {...ink(2.5)} />
      <ellipse cx={-20} cy={-5} rx={13} ry={6} fill="#5b2f22" />
      <ellipse cx={-20} cy={-9} rx={14} ry={7} fill="#c97a35" {...ink(2.5)} />
      <ellipse cx={-23} cy={-11} rx={5} ry={2} fill="#e8a466" />
      {cup(17, -2)}
      {cup(33, 12)}
    </g>
  );
}

/** Planta grande (monstera) en maceta. Origen: base de la maceta. */
export function BigPlant() {
  const leaves: Array<[number, number]> = [
    [-160, 1.25],
    [-128, 1.65],
    [-96, 1.9],
    [-64, 1.7],
    [-28, 1.3],
  ];
  return (
    <g>
      {leaves.map(([rot, s]) => (
        <g key={rot} transform={`translate(0 -34) rotate(${rot}) scale(${s})`}>
          <path d="M0 0 C12 -11 28 -8 36 0 C28 8 12 11 0 0 Z" fill="#7fb36e" stroke={BR} strokeWidth={3 / s} strokeLinejoin="round" />
          <path d="M4 0 H32" stroke="#5d8f4f" strokeWidth={2 / s} strokeLinecap="round" />
        </g>
      ))}
      <path d="M-21 -34 H21 L16 0 H-16 Z" fill="#e8a466" {...ink(3.5)} />
      <rect x={-24} y={-40} width={48} height={9} rx={3} fill="#d98f52" {...ink(3)} />
    </g>
  );
}

/** Plantita redonda en maceta rosa. Origen: base de la maceta. */
export function SmallPlant() {
  const balls: Array<[number, number, number]> = [
    [-11, -36, 12],
    [10, -38, 12],
    [0, -50, 13],
  ];
  return (
    <g>
      {balls.map(([dx, dy, r]) => (
        <circle key={`${dx}-${dy}`} cx={dx} cy={dy} r={r} fill="#8fc47c" {...ink(3)} />
      ))}
      <path d="M-15 -26 H15 L11 0 H-11 Z" fill={BLUSH} {...ink(3)} />
    </g>
  );
}

/** Farol chōchin; se mece suave. Origen: el punto de donde cuelga. */
export function Lantern() {
  const cy = 70;
  const ribs = [-26, -13, 0, 13, 26];
  return (
    <g className={styles.sway}>
      <line x1={0} y1={0} x2={0} y2={24} {...ink(3)} />
      <circle cx={0} cy={0} r={4.5} fill="#f2c14e" {...ink(2.5)} />
      <rect x={-14} y={22} width={28} height={10} rx={3} fill="#5b3a2c" {...ink(3)} />
      <ellipse cx={0} cy={cy} rx={27} ry={38} fill="#e06a55" {...ink()} />
      <g fill="none" stroke="#b94a3a" strokeWidth={2.5}>
        {ribs.map((d) => {
          const w = 27 * Math.sqrt(1 - (d / 38) ** 2);
          return <path key={d} d={`M${-w} ${cy + d} Q0 ${cy + d + 6} ${w} ${cy + d}`} />;
        })}
      </g>
      <rect x={-10} y={cy - 17} width={20} height={34} rx={5} fill="#fbf3e6" {...ink(2.5)} />
      <path d={heartPath} transform={`translate(0 ${cy}) scale(0.75)`} fill="#e06a55" />
      <rect x={-14} y={cy + 34} width={28} height={10} rx={3} fill="#5b3a2c" {...ink(3)} />
      <line x1={0} y1={cy + 44} x2={0} y2={cy + 58} {...ink(3)} />
      <circle cx={0} cy={cy + 62} r={4} fill="#f2c14e" {...ink(2.5)} />
    </g>
  );
}

/** Shisa, el guardián de Okinawa. Origen: base; mira a la derecha (o a la izquierda con flip). */
export function Shisa({ flip = false }: { flip?: boolean }) {
  const mane: Array<[number, number]> = [100, 135, 170, 205, 240, 275, 310].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return [12 + 19 * Math.cos(rad), -44 + 19 * Math.sin(rad)];
  });
  return (
    <g transform={flip ? "scale(-1 1)" : undefined}>
      <path d="M-18 -14 C-34 -18 -36 -40 -24 -46 C-26 -36 -18 -30 -12 -26 Z" fill="#c8743f" {...ink(3)} />
      <path d="M-22 0 C-24 -22 -12 -34 4 -34 C18 -34 24 -20 22 0 Z" fill="#e8a466" {...ink(3.5)} />
      <rect x={8} y={-17} width={11} height={17} rx={4} fill="#e8a466" {...ink(3)} />
      {mane.map(([mx, my]) => (
        <circle key={`${mx.toFixed(1)}-${my.toFixed(1)}`} cx={mx} cy={my} r={7.5} fill="#c8743f" {...ink(2.5)} />
      ))}
      <circle cx={12} cy={-44} r={16} fill="#e8a466" {...ink(3.5)} />
      <path d="M2 -57 L5 -67 L12 -59 Z" fill="#e8a466" {...ink(2.5)} />
      <circle cx={16} cy={-48} r={2.8} fill={BR} />
      <ellipse cx={24} cy={-40} rx={6.5} ry={5} fill="#f3c38f" {...ink(2.5)} />
      <path d="M13 -33 Q20 -26 28 -33" fill="#fbf3e6" {...ink(2.5)} />
      <circle cx={9} cy={-38} r={3.5} fill={BLUSH} />
    </g>
  );
}
