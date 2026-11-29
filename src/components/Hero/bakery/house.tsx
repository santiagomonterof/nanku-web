import { useId } from "react";
import s from "./house.module.scss";

/*
 * La casa: pared de tablas verticales de madera clara (como el itabari de las
 * machiya), un pilar a cada lado y el piso abajo. Ocupa todo el marco; el tejado
 * (un sticker más) va encima y los muebles se apoyan en el piso.
 * Todo se mide en píxeles del marco; `k` es la escala de los stickers.
 */

/** Medidas de la casa a la escala `k` (en píxeles). */
export function houseMetrics(k: number) {
  const floor = 20 * k;
  return {
    pillar: 16 * k,
    floor,
    /** Alto de la cara de arriba del piso, donde se apoyan los muebles. */
    floorTop: 7 * k,
    /** Línea donde se apoyan los muebles: un poco dentro de la cara de arriba del piso. */
    standLine: (h: number) => h - floor + 6 * k,
    radius: Math.max(10, 18 * k),
  };
}

/** Número pseudoaleatorio estable (0–1): las vetas no cambian entre visitas. */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export default function House({ w, h, k, eave }: { w: number; h: number; k: number; eave: number }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clip = `house-clip-${id}`;
  const shade = `house-shade-${id}`;
  const { pillar, floor, floorTop, radius } = houseMetrics(k);
  const line = Math.max(1, 1.3 * k);

  const wallBottom = h - floor;
  const inner = w - pillar * 2;
  const count = Math.max(1, Math.round(inner / (44 * k)));
  const step = inner / count;

  const seams: string[] = [];
  const grain: string[] = [];
  const knots: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < count; i++) {
    const x0 = pillar + i * step;
    if (i > 0) seams.push(`M${x0} 0 V${wallBottom}`);
    // Una veta ondulada por tabla, de largo y altura distintos.
    const gx = x0 + step * (0.3 + 0.4 * hash(i));
    const gy = wallBottom * (0.05 + 0.4 * hash(i + 50));
    const len = wallBottom * (0.3 + 0.45 * hash(i + 99));
    const amp = step * 0.14 * (hash(i + 21) > 0.5 ? 1 : -1);
    grain.push(`M${gx} ${gy} q${amp} ${len * 0.25} 0 ${len * 0.5} t0 ${len * 0.5}`);
    // Algunos nudos sueltos.
    if (hash(i + 7) > 0.8) {
      knots.push({ x: x0 + step * (0.3 + 0.4 * hash(i + 3)), y: wallBottom * (0.15 + 0.7 * hash(i + 11)) });
    }
  }

  // Tablas del piso: juntas cada tanto en la cara del frente.
  const boards: string[] = [];
  const boardStep = 130 * k;
  for (let x = boardStep * 0.6; x < w - 10; x += boardStep) boards.push(`M${x} ${wallBottom + floorTop} V${h}`);

  return (
    <>
      <defs>
        <clipPath id={clip}>
          <rect x={0} y={0} width={w} height={h} rx={radius} />
        </clipPath>
        <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={s.eaveShadow} stopOpacity={0.16} />
          <stop offset="1" className={s.eaveShadow} stopOpacity={0} />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${clip})`}>
        <rect className={s.wall} x={0} y={0} width={w} height={h} />
        <path className={s.grain} d={grain.join(" ")} strokeWidth={line * 1.2} />
        {knots.map((knot, i) => (
          <g key={i}>
            <ellipse className={s.knot} cx={knot.x} cy={knot.y} rx={4.5 * k} ry={2.8 * k} strokeWidth={line} />
            <ellipse className={s.seam} cx={knot.x} cy={knot.y} rx={1.8 * k} ry={1.1 * k} strokeWidth={line} />
          </g>
        ))}
        <path className={s.seam} d={seams.join(" ")} strokeWidth={line} />

        {/* Sombra del alero sobre la pared. */}
        <rect x={0} y={eave} width={w} height={26 * k} fill={`url(#${shade})`} />

        {/* Pilares */}
        <rect className={s.pillar} x={0} y={0} width={pillar} height={wallBottom} />
        <rect className={s.pillar} x={w - pillar} y={0} width={pillar} height={wallBottom} />
        <path
          className={s.seam}
          d={`M${pillar} 0 V${wallBottom} M${w - pillar} 0 V${wallBottom}`}
          strokeWidth={line}
        />
        <path
          className={s.grain}
          d={`M${pillar * 0.45} ${eave + 20 * k} V${wallBottom * 0.7} M${w - pillar * 0.55} ${eave + 40 * k} V${wallBottom * 0.85}`}
          strokeWidth={line * 1.2}
        />

        {/* Piso: cara de arriba clara y frente más oscuro */}
        <rect className={s.floorFront} x={0} y={wallBottom} width={w} height={floor} />
        <rect className={s.floorTop} x={0} y={wallBottom} width={w} height={floorTop} />
        <path
          className={s.seam}
          d={`M0 ${wallBottom} H${w} M0 ${wallBottom + floorTop} H${w} ${boards.join(" ")}`}
          strokeWidth={line}
        />
      </g>
    </>
  );
}
