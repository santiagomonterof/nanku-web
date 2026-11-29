import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import s from "./stickers.module.scss";

/*
 * Stickers de una panadería japonesa tradicional (パン屋), dibujados en SVG.
 * Estilo de libro de stickers: colores planos, contorno marrón grueso y,
 * alrededor, el troquel blanco (lo agrega HeroFrame con otra capa del mismo dibujo).
 *
 * Cada sticker tiene su caja (w × h) en unidades propias; HeroFrame lo escala.
 * Elementos tomados de las fachadas de machiya: tejado de kawara, noren índigo
 * con letras blancas, chōchin (farol de papel), kanban (letrero de madera),
 * celosías kōshi, fuda (tablillas del menú), maneki-neko, daruma y furin.
 */

export type StickerId =
  | "noren"
  | "lantern"
  | "kanban"
  | "furin"
  | "shelf"
  | "jar"
  | "teapot"
  | "bonsai"
  | "melonTray"
  | "andagi"
  | "fuda"
  | "wallShelf"
  | "maneki"
  | "daruma"
  | "showcase"
  | "tongs"
  | "shokupan";

type Sticker = {
  w: number;
  h: number;
  art: ReactNode;
  /** Lo que se come: solo estos stickers reaccionan al cursor. */
  edible?: boolean;
};

/** Caracteres en columna (tategaki). La raya larga «ー» se gira para que quede vertical. */
function vertical(text: string, x: number, y: number, step: number, size: number, paint: string) {
  return text.split("").map((ch, i) => {
    const cy = y + i * step;
    return (
      <text
        key={i}
        className={cx(s.ja, paint)}
        x={x}
        y={cy}
        fontSize={size}
        transform={ch === "ー" ? `rotate(90 ${x} ${cy})` : undefined}
      >
        {ch}
      </text>
    );
  });
}

/** Meron pan: domo dorado con la cuadrícula de la costra. */
function melonPan(x: number, bottom: number, key?: number) {
  const b = bottom;
  return (
    <g key={key}>
      <path className={s.crust} d={`M${x} ${b} C${x} ${b - 32} ${x + 42} ${b - 32} ${x + 42} ${b} Z`} />
      <path
        className={cx(s.line, s.soft)}
        d={[
          `M${x + 6} ${b - 6} L${x + 20} ${b - 20}`,
          `M${x + 16} ${b - 2} L${x + 32} ${b - 18}`,
          `M${x + 28} ${b - 2} L${x + 38} ${b - 12}`,
          `M${x + 36} ${b - 6} L${x + 22} ${b - 20}`,
          `M${x + 26} ${b - 2} L${x + 10} ${b - 18}`,
          `M${x + 14} ${b - 2} L${x + 5} ${b - 11}`,
        ].join(" ")}
      />
    </g>
  );
}

/** Sata andagi: bolita frita con la grieta clara de arriba. */
function andagi(cx0: number, cy0: number, key?: number) {
  return (
    <g key={key}>
      <circle className={s.fried} cx={cx0} cy={cy0} r={14} />
      <path
        className={cx(s.butter, s.flat)}
        d={`M${cx0 - 9} ${cy0 - 3} l4 -6 l4 4 l3 -6 l4 5 l3 -4 Q${cx0 + 4} ${cy0 + 3} ${cx0 - 9} ${cy0 - 3} Z`}
      />
    </g>
  );
}

/** Tejado de tejas kawara del ancho pedido (en unidades), con la viga de madera debajo. */
export function roofArt(width: number) {
  const tile = 26;
  const count = Math.ceil(width / tile);
  const step = width / count;
  const seams: string[] = [];
  for (let i = 1; i < count; i++) seams.push(`M${i * step} 8 V30`);
  return (
    <>
      <rect className={s.woodDark} x={6} y={34} width={width - 12} height={12} rx={3} />
      <rect className={s.tile} x={0} y={4} width={width} height={30} rx={4} />
      <path className={cx(s.line, s.soft)} d={seams.join(" ")} />
      <rect className={s.tileLight} x={-6} y={0} width={width + 12} height={9} rx={4.5} />
      {Array.from({ length: count }, (_, i) => {
        const x = i * step + step / 2;
        return (
          <g key={i}>
            <circle className={s.tileLight} cx={x} cy={34} r={step * 0.38} />
            <circle className={cx(s.line, s.soft)} cx={x} cy={34} r={step * 0.17} />
          </g>
        );
      })}
    </>
  );
}

export const ROOF_H = 46;

export const STICKERS: Record<StickerId, Sticker> = {
  // Noren índigo de tres paños: パン屋, «panadería».
  noren: {
    w: 190,
    h: 104,
    art: (
      <>
        {[0, 1, 2].map((i) => {
          const x = 8 + i * 60;
          return (
            <g key={i}>
              <path className={s.indigo} d={`M${x} 6 H${x + 56} V98 Q${x + 28} 104 ${x} 98 Z`} />
              <text className={cx(s.ja, s.paper)} x={x + 28} y={56} fontSize={30}>
                {"パン屋"[i]}
              </text>
            </g>
          );
        })}
        <rect className={s.woodDark} x={0} y={0} width={190} height={11} rx={5.5} />
      </>
    ),
  },

  // Chōchin de papel con 菓 (dulces).
  lantern: {
    w: 56,
    h: 92,
    art: (
      <>
        <path className={s.line} d="M28 0 V14" />
        <ellipse className={s.shu} cx={28} cy={50} rx={26} ry={31} />
        <path className={cx(s.line, s.soft)} d="M5 37 Q28 42 51 37 M2 50 Q28 55 54 50 M5 63 Q28 68 51 63" />
        <text className={cx(s.ja, s.paper)} x={28} y={50} fontSize={25}>
          菓
        </text>
        <rect className={s.ink} x={15} y={12} width={26} height={9} rx={2.5} />
        <rect className={s.ink} x={15} y={79} width={26} height={9} rx={2.5} />
      </>
    ),
  },

  // Kanban colgante de madera con techito: 焼きたて, «recién horneado».
  kanban: {
    w: 48,
    h: 156,
    art: (
      <>
        <path className={s.line} d="M13 0 L15 20 M35 0 L33 20" />
        <rect className={s.wood} x={7} y={22} width={34} height={130} rx={3} />
        <rect className={cx(s.line, s.soft)} x={11} y={32} width={26} height={112} rx={1.5} />
        {vertical("焼きたて", 24, 50, 26, 19, s.ink)}
        <path className={s.tile} d="M0 28 Q24 8 48 28 L44 32 H4 Z" />
      </>
    ),
  },

  // Furin: campanita de vidrio con su tira de papel.
  furin: {
    w: 34,
    h: 80,
    art: (
      <>
        <path className={s.line} d="M17 0 V9 M17 30 V48" />
        <path className={s.glass} d="M4 31 Q4 9 17 9 Q30 9 30 31 Z" />
        <path className={cx(s.line, s.soft)} d="M8 23 q2.25 -3 4.5 0 q2.25 3 4.5 0 q2.25 -3 4.5 0 q2.25 3 4.5 0" />
        <path className={s.blush} d="M11 48 H23 V78 H11 Z" />
      </>
    ),
  },

  // Estantería de madera: dos repisas y abajo puertas de celosía kōshi.
  shelf: {
    w: 200,
    h: 330,
    art: (
      <>
        <rect className={s.woodBack} x={8} y={6} width={184} height={316} />
        <rect className={s.woodDark} x={0} y={4} width={12} height={324} rx={3} />
        <rect className={s.woodDark} x={188} y={4} width={12} height={324} rx={3} />
        <rect className={s.wood} x={-6} y={0} width={212} height={12} rx={4} />
        <rect className={s.wood} x={6} y={103} width={188} height={10} rx={3} />
        <rect className={s.wood} x={6} y={208} width={188} height={10} rx={3} />
        <rect className={s.wood} x={14} y={222} width={84} height={96} rx={3} />
        <rect className={s.wood} x={102} y={222} width={84} height={96} rx={3} />
        <path
          className={cx(s.line, s.soft)}
          d={[24, 35, 46, 57, 68, 79, 90, 112, 123, 134, 145, 156, 167, 178].map((x) => `M${x} 229 V311`).join(" ")}
        />
        <circle className={s.ink} cx={91} cy={270} r={2.6} />
        <circle className={s.ink} cx={109} cy={270} r={2.6} />
        <rect className={s.woodDark} x={-3} y={318} width={206} height={12} rx={3} />
      </>
    ),
  },

  // Frasco de karintou con etiqueta 黒糖 (azúcar negra de Okinawa).
  jar: {
    w: 46,
    h: 66,
    edible: true,
    art: (
      <>
        <rect className={s.glass} x={2} y={10} width={42} height={55} rx={11} />
        <rect className={s.kokuto} x={7} y={46} width={17} height={6} rx={3} transform="rotate(-16 15 49)" />
        <rect className={s.kokuto} x={22} y={44} width={16} height={6} rx={3} transform="rotate(20 30 47)" />
        <rect className={s.kokuto} x={10} y={54} width={18} height={6} rx={3} transform="rotate(7 19 57)" />
        <rect className={s.kokuto} x={26} y={55} width={12} height={6} rx={3} transform="rotate(-24 32 58)" />
        <rect className={s.paper} x={9} y={20} width={28} height={17} rx={2} />
        <text className={cx(s.ja, s.ink)} x={23} y={28.5} fontSize={10}>
          黒糖
        </text>
        <rect className={cx(s.paper, s.flat)} x={37} y={40} width={3} height={13} rx={1.5} />
        <rect className={s.shu} x={6} y={2} width={34} height={11} rx={3} />
      </>
    ),
  },

  // Kyūsu: tetera japonesa con el mango recto al costado.
  teapot: {
    w: 70,
    h: 52,
    art: (
      <>
        <path className={s.blue} d="M52 30 L66 19 L69 24 L55 37 Z" />
        <path className={s.blue} d="M14 32 Q3 30 1 19 L6 17 Q9 26 16 27 Z" />
        <path className={s.blue} d="M10 22 Q10 50 32 50 Q54 50 54 22 Z" />
        <path className={cx(s.line, s.soft)} d="M15 35 Q32 42 49 35" />
        <ellipse className={s.blue} cx={32} cy={22} rx={22} ry={5} />
        <circle className={s.blue} cx={32} cy={14} r={4} />
      </>
    ),
  },

  // Pino bonsái en maceta índigo.
  bonsai: {
    w: 76,
    h: 72,
    art: (
      <>
        <path className={s.woodDark} d="M35 58 Q29 44 39 36 Q47 30 43 21 L49 21 Q53 32 45 40 Q39 46 43 58 Z" />
        <path className={s.green} d="M6 36 Q4 26 14 26 Q18 18 28 22 Q36 22 36 30 Q38 38 28 38 H10 Q6 38 6 36 Z" />
        <path className={s.green} d="M30 18 Q28 8 40 8 Q46 2 54 8 Q64 8 62 16 Q62 22 54 22 H36 Q30 22 30 18 Z" />
        <path className={s.green} d="M46 36 Q46 28 56 28 Q62 22 68 28 Q74 30 72 36 Q70 40 62 40 H50 Q46 40 46 36 Z" />
        <path className={s.indigo} d="M19 58 H57 L53 72 H23 Z" />
        <rect className={s.indigo} x={16} y={54} width={44} height={6} rx={2} />
      </>
    ),
  },

  // Bandeja con tres meron pan.
  melonTray: {
    w: 152,
    h: 56,
    edible: true,
    art: (
      <>
        {[0, 1, 2].map((i) => melonPan(9 + i * 46, 46, i))}
        <rect className={s.steel} x={0} y={44} width={152} height={12} rx={5} />
      </>
    ),
  },

  // Canasta de bambú con sata andagi.
  andagi: {
    w: 96,
    h: 64,
    edible: true,
    art: (
      <>
        {andagi(26, 28, 0)}
        {andagi(70, 28, 1)}
        {andagi(48, 21, 2)}
        <path className={s.wood} d="M4 36 H92 L82 63 H14 Z" />
        <path className={cx(s.line, s.soft)} d="M8 46 H88 M11 55 H85 M27 36 L30 63 M48 36 V63 M69 36 L66 63" />
        <rect className={s.woodDark} x={0} y={32} width={96} height={8} rx={4} />
      </>
    ),
  },

  // Fuda: tablillas del menú colgadas en la pared.
  fuda: {
    w: 96,
    h: 92,
    art: (
      <>
        {["メロンパン", "アンダギー", "かりんとう"].map((name, i) => {
          const x = 6 + i * 30;
          return (
            <g key={name}>
              <rect className={s.wood} x={x} y={8} width={24} height={82} rx={2} />
              {vertical(name, x + 12, 22, 13.5, 11, s.ink)}
            </g>
          );
        })}
        <rect className={s.woodDark} x={0} y={0} width={96} height={9} rx={4.5} />
      </>
    ),
  },

  // Repisa de pared con dos ménsulas.
  wallShelf: {
    w: 156,
    h: 22,
    art: (
      <>
        <path className={s.woodDark} d="M18 8 H34 L18 22 Z M122 8 H138 L138 22 Z" />
        <rect className={s.wood} x={0} y={0} width={156} height={10} rx={3} />
      </>
    ),
  },

  // Maneki-neko: el gato de la suerte con la pata levantada.
  maneki: {
    w: 62,
    h: 80,
    art: (
      <>
        <path className={s.paper} d="M15 27 L16 9 L28 19 Z" />
        <path className={s.paper} d="M51 27 L50 9 L38 19 Z" />
        <path className={s.paper} d="M12 46 Q9 78 31 78 Q53 78 50 46 Z" />
        <ellipse className={s.paper} cx={33} cy={34} rx={22} ry={18} />
        <path className={cx(s.blush, s.flat)} d="M18 22 L18 13 L24 19 Z M48 22 L48 13 L42 19 Z" />
        <path className={cx(s.blush, s.flat)} d="M39 18 q8 1 9 9 q-7 -1 -9 -9 Z" />
        <path className={s.line} d="M22 34 q4 -4 8 0 M36 34 q4 -4 8 0 M31 39 q2 2 4 0" />
        <circle className={cx(s.blush, s.flat)} cx={20} cy={41} r={3.5} />
        <circle className={cx(s.blush, s.flat)} cx={46} cy={41} r={3.5} />
        <path className={s.shu} d="M15 48 Q33 56 51 48 L51 53 Q33 61 15 53 Z" />
        <circle className={s.gold} cx={33} cy={58} r={4.5} />
        <ellipse className={s.gold} cx={42} cy={68} rx={8} ry={9.5} />
        <path className={s.line} d="M42 62 V74" />
        <path className={s.paper} d="M6 34 Q1 18 9 12 Q17 10 19 20 L18 36 Z" />
      </>
    ),
  },

  // Daruma con un solo ojo pintado y 福 (fortuna).
  daruma: {
    w: 48,
    h: 54,
    art: (
      <>
        <path className={s.shu} d="M24 2 Q46 2 46 30 Q46 52 24 52 Q2 52 2 30 Q2 2 24 2 Z" />
        <ellipse className={s.paper} cx={24} cy={24} rx={14} ry={12} />
        <circle className={s.ink} cx={18} cy={24} r={3.4} />
        <circle className={s.paper} cx={30} cy={24} r={3.4} />
        <path className={s.line} d="M12 17 q5 -3 9 0 M27 17 q5 -3 9 0 M21 31 q3 2 6 0" />
        <text className={cx(s.ja, s.gold)} x={24} y={43} fontSize={10}>
          福
        </text>
      </>
    ),
  },

  // Vitrina: caja de vidrio con panes sobre un mueble de celosía.
  showcase: {
    w: 212,
    h: 172,
    art: (
      <>
        <rect className={s.wood} x={0} y={96} width={212} height={66} rx={4} />
        <path
          className={cx(s.line, s.soft)}
          d={Array.from({ length: 16 }, (_, i) => `M${14 + i * 12} 104 V154`).join(" ")}
        />
        <rect className={s.woodDark} x={4} y={158} width={204} height={14} rx={3} />
        <rect className={s.glass} x={6} y={8} width={200} height={90} rx={8} />
        <path className={cx(s.paper, s.flat)} d="M190 14 h8 l-30 42 h-8 Z" />
        <path className={s.line} d="M10 54 H202" />
        {[34, 66, 98].map((x) => (
          <g key={x}>
            <circle className={s.crust} cx={x} cy={41} r={11} />
            <circle className={cx(s.ink, s.flat)} cx={x} cy={38} r={1.6} />
          </g>
        ))}
        {melonPan(120, 52)}
        {melonPan(164, 52)}
        {[42, 86, 130, 172].map((x) => (
          <ellipse key={x} className={s.fried} cx={x} cy={86} rx={17} ry={9} />
        ))}
        <rect className={s.woodDark} x={0} y={2} width={212} height={10} rx={4} />
      </>
    ),
  },

  // Bandeja de autoservicio con pinzas, como en las panaderías de Japón.
  tongs: {
    w: 100,
    h: 34,
    art: (
      <>
        <rect className={s.steel} x={0} y={18} width={100} height={14} rx={5} />
        <path className={cx(s.line, s.soft)} d="M8 23 H92" />
        <path className={s.line} d="M22 17 L80 3 M24 20 L82 10" />
        <circle className={s.steel} cx={21} cy={18.5} r={3.6} />
      </>
    ),
  },

  // Shokupan (pan de molde) con su faja de papel.
  shokupan: {
    w: 74,
    h: 54,
    edible: true,
    art: (
      <>
        <path className={s.crust} d="M4 52 V24 Q4 8 18 10 Q24 2 37 4 Q50 2 56 10 Q70 8 70 24 V52 Z" />
        <path
          className={cx(s.fried, s.flat)}
          d="M8 22 Q8 13 18 14 Q24 7 37 8 Q50 7 56 14 Q66 13 66 22 Q50 17 37 19 Q22 17 8 22 Z"
        />
        <rect className={s.paper} x={4} y={32} width={66} height={12} />
        <text className={cx(s.ja, s.ink)} x={37} y={38} fontSize={8.5}>
          食パン
        </text>
      </>
    ),
  },
};
