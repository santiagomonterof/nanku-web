"use client";

import { useEffect, useId, useRef } from "react";
import gsap from "gsap";
import { bunnyMeta as m, bunnyPaths as p } from "@/components/brand/paths";
import { houseMetrics } from "./house";
import s from "./curtain.module.scss";

/*
 * Noren de entrada: la cortina índigo que cuelga en la puerta de las tiendas
 * japonesas. Tapa el interior de la casa mientras sale el preloader y después
 * sus paños se abren hacia los costados, como al entrar a la panadería.
 *
 * El dibujo (el conejo de la marca en blanco dentro de un círculo, como un mon,
 * el nombre en vertical y las puntadas sashiko) se pinta para toda la cortina
 * y cada paño muestra su parte: por eso el emblema se parte en dos al abrirse.
 */

/** Tiempos de la apertura, en segundos desde que sale el preloader. */
export const CURTAIN = {
  /** Espera a que el preloader termine de subir y se vea la fachada. */
  start: 0.65,
  /** Lo que tarda cada paño en correrse. */
  open: 1.2,
  /** Desfase entre paños: primero los del centro. */
  stagger: 0.1,
};

/** Cuándo conviene que aparezca el logo: el centro de la cortina ya está abierto. */
export const LOGO_AFTER_CURTAIN = 0.95;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function vertical(text: string, x: number, y: number, step: number, size: number) {
  return text.split("").map((ch, i) => (
    <text key={i} className={s.ja} x={x} y={y + i * step} fontSize={size}>
      {ch}
    </text>
  ));
}

/** El dibujo completo de la cortina, en coordenadas de la cortina (W × H). */
function NorenArt({ W, H, k, id }: { W: number; H: number; k: number; id: string }) {
  const band = 20 * k + 6;
  const body = H - band;

  // Emblema: el conejo en línea blanca dentro de un aro.
  const R = Math.min(W * 0.22, body * 0.23, 160);
  const cx = W / 2;
  const cy = band + body * 0.42;
  const bunnyH = R * 1.42;
  const scale = bunnyH / m.height;
  const bunnyW = m.width * scale;

  // Nombre en vertical a cada lado.
  const fs = clamp(Math.min(W * 0.026, body * 0.06), 14, 34);
  const step = fs * 1.2;
  const ty = band + body * 0.14 + fs / 2;

  const stitch = Math.max(1.2, 1.6 * k);
  const dash = `${7 * k + 2} ${5 * k + 2}`;

  return (
    <>
      <defs>
        <pattern id={`${id}-weave`} width={5} height={5} patternUnits="userSpaceOnUse">
          <path className={s.weave} d="M0.5 0 V5" />
        </pattern>
      </defs>

      <rect className={s.fabric} x={0} y={0} width={W} height={H} />
      <rect x={0} y={0} width={W} height={H} fill={`url(#${id}-weave)`} />
      <rect className={s.band} x={0} y={0} width={W} height={band} />
      <path className={s.stitch} d={`M0 ${band - 6 * k} H${W}`} strokeWidth={stitch} strokeDasharray={dash} />
      <path className={s.stitch} d={`M0 ${H - 16 * k} H${W}`} strokeWidth={stitch} strokeDasharray={dash} />

      <circle className={s.ring} cx={cx} cy={cy} r={R} strokeWidth={R * 0.06} />
      <g className={s.white} transform={`translate(${cx - bunnyW / 2} ${cy - bunnyH / 2 + R * 0.03}) scale(${scale})`}>
        <path d={p.head} />
        <path d={p.earL} />
        <path d={p.earR} />
        <path d={p.mouth} />
        <path d={p.teeth} />
        <path d={p.noseTop} />
        <path d={p.noseBottom} />
        <path d={p.noseHeart} transform={`translate(${m.nose.cx} ${m.nose.cy}) rotate(-12)`} />
        <ellipse cx={m.eyeL.cx} cy={m.eyeL.cy} rx={m.eyeL.rx} ry={m.eyeL.ry} />
        <ellipse cx={m.eyeR.cx} cy={m.eyeR.cy} rx={m.eyeR.rx} ry={m.eyeR.ry} />
      </g>

      {vertical("なんくるないさ", W * 0.11, ty, step, fs)}
      {vertical("手作りのお菓子", W * 0.89, ty, step, fs)}
    </>
  );
}

type Props = {
  /** Tamaño de la casa y escala de los stickers. */
  w: number;
  h: number;
  k: number;
  /** Borde de abajo del tejado: de ahí cuelga la cortina. */
  eave: number;
  /** Cuando pasa a `true`, la cortina se abre (una sola vez). */
  open: boolean;
};

export default function NorenCurtain({ w, h, k, eave, open }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  // El vano va de pilar a pilar y de la viga hasta el piso: tapa la base de los muebles
  // con su borde blanco y su sombra.
  const { pillar, standLine } = houseMetrics(k);
  const W = w - pillar * 2;
  const H = standLine(h) + 9 * k - eave;

  // Paños por lado según el ancho: uno en celular, dos o tres en escritorio.
  const perSide = clamp(Math.round(W / 2 / 280), 1, 3);
  const count = perSide * 2;
  const slice = W / count;
  const slit = Math.max(3, 4 * k);
  const panels = Array.from({ length: count }, (_, i) => {
    const x0 = i * slice + (i > 0 ? slit / 2 : 0);
    const x1 = (i + 1) * slice - (i < count - 1 ? slit / 2 : 0);
    const left = i < perSide;
    return {
      i,
      x0,
      x1,
      side: left ? "left" : "right",
      // 0 = el paño del centro, que se mueve primero.
      rank: left ? perSide - 1 - i : i - perSide,
      // Recorrido hasta quedar escondido detrás del pilar (con margen por el balanceo).
      travel: left ? x1 + 48 : W - x0 + 48,
    };
  });

  useEffect(() => {
    const el = root.current;
    if (!open || !el) return;
    const ctx = gsap.context(() => {
      const items = Array.from(el.querySelectorAll<HTMLElement>("[data-panel]"));
      const tl = gsap.timeline({
        delay: CURTAIN.start,
        // Ya abierta, la cortina se quita del todo.
        onComplete: () => gsap.set(el, { autoAlpha: 0 }),
      });
      items.forEach((panel) => {
        const dir = panel.dataset.side === "left" ? -1 : 1;
        const at = Number(panel.dataset.rank) * CURTAIN.stagger;
        tl.to(panel, { x: dir * Number(panel.dataset.travel), duration: CURTAIN.open, ease: "power3.inOut" }, at);
        // La tela se balancea desde la vara: abajo queda un poco atrás y después se endereza.
        tl.to(panel, { rotation: dir * 5, duration: CURTAIN.open * 0.45, ease: "sine.out" }, at);
        tl.to(panel, { rotation: 0, duration: CURTAIN.open * 0.55, ease: "sine.inOut" }, at + CURTAIN.open * 0.45);
      });
    }, el);
    return () => ctx.revert();
  }, [open]);

  if (W <= 0 || H <= 0) return null;

  return (
    <div ref={root} aria-hidden="true">
      <div className={s.doorway} style={{ left: pillar, top: eave, width: W, height: H }}>
        {panels.map((panel) => (
          <div
            key={panel.i}
            className={s.panel}
            data-panel=""
            data-side={panel.side}
            data-rank={panel.rank}
            data-travel={panel.travel}
            style={{ left: panel.x0, width: panel.x1 - panel.x0, zIndex: count - panel.rank }}
          >
            <svg
              className={s.cloth}
              viewBox={`${panel.x0} 0 ${panel.x1 - panel.x0} ${H}`}
              preserveAspectRatio="none"
              focusable="false"
            >
              <NorenArt W={W} H={H} k={k} id={`noren-${uid}-${panel.i}`} />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}
