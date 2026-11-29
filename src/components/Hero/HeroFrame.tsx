"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import NorenCurtain from "./bakery/curtain";
import House from "./bakery/house";
import { layoutScene, type Box } from "./bakery/layout";
import { roofArt, STICKERS } from "./bakery/stickers";
import styles from "./HeroFrame.module.scss";

/*
 * El inicio como una panadería japonesa hecha de stickers: una casa de madera
 * con su tejado, y adentro los muebles, los panes y los adornos.
 * La escena ya está armada detrás de un noren (la cortina de la entrada) que se
 * abre hacia los costados cuando sale el preloader, como al entrar a la tienda.
 * Solo lo que se come (panes, andagi, karintou) reacciona al cursor y al toque.
 */

type Size = { w: number; h: number; logo: Box | null };

/** Las tres capas de un sticker: sombra, troquel blanco y dibujo. */
function Sticker({ art, x, y, k, edible }: { art: ReactNode; x: number; y: number; k: number; edible?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <g className={edible ? styles.peel : undefined} data-edible={edible ? "" : undefined}>
        <g data-piece="">
          <g className={styles.shadow}>{art}</g>
          <g className={styles.cut}>{art}</g>
          <g className={styles.art}>{art}</g>
        </g>
      </g>
    </g>
  );
}

export default function HeroFrame({ ready, logo }: { ready: boolean; logo: RefObject<HTMLElement | null> }) {
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  const reduce = useReducedMotion();

  // Se mide la casa y dónde queda el logo dentro de ella, para armar la escena alrededor.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const mark = logo.current?.getBoundingClientRect();
      // Medidas de maquetación (sin transformaciones de los contenedores).
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const sx = box.width / w || 1;
      const sy = box.height / h || 1;
      const next: Size = {
        w,
        h,
        logo: mark
          ? {
              x0: (mark.left - box.left) / sx,
              y0: (mark.top - box.top) / sy,
              x1: (mark.right - box.left) / sx,
              y1: (mark.bottom - box.top) / sy,
            }
          : null,
      };
      setSize((prev) =>
        prev &&
        prev.w === next.w &&
        prev.h === next.h &&
        Math.round(prev.logo?.x0 ?? 0) === Math.round(next.logo?.x0 ?? 0) &&
        Math.round(prev.logo?.y0 ?? 0) === Math.round(next.logo?.y0 ?? 0)
          ? prev
          : next,
      );
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (logo.current) ro.observe(logo.current);
    return () => ro.disconnect();
  }, [logo]);

  // Al tocar algo comestible, se sacude como si lo despegaras y lo volvieras a pegar.
  const wiggle = (e: PointerEvent<SVGSVGElement>) => {
    const target = e.target as Element;
    if (!target.closest?.("[data-edible]")) return;
    const piece = target.closest("[data-piece]");
    if (!piece || gsap.isTweening(piece)) return;
    gsap.fromTo(
      piece,
      { rotation: gsap.utils.random([-8, 8]), scale: 1.06 },
      {
        rotation: 0,
        scale: 1,
        duration: 0.8,
        ease: "elastic.out(1, 0.35)",
        transformOrigin: "50% 100%",
        clearProps: "transform",
      },
    );
  };

  const scene = size ? layoutScene(size.w, size.h, size.logo) : null;

  return (
    <>
      <div ref={root} className={styles.frame} aria-hidden="true">
        <svg
          className={styles.house}
          viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}
          preserveAspectRatio="none"
          focusable="false"
        >
          {size && scene && <House w={size.w} h={size.h} k={scene.k} eave={scene.eave} />}
        </svg>

        <svg
          className={styles.scene}
          viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}
          preserveAspectRatio="none"
          focusable="false"
          onPointerDown={wiggle}
        >
          {scene && (
            <>
              {scene.stickers.map((item) => (
                <Sticker
                  key={item.key}
                  art={STICKERS[item.id].art}
                  edible={STICKERS[item.id].edible}
                  x={item.x}
                  y={item.y}
                  k={scene.k}
                />
              ))}
              {/* El tejado va encima de todo: de él cuelgan el noren, el farol y el letrero. */}
              <Sticker art={roofArt(scene.roof.width)} x={scene.roof.x} y={scene.roof.y} k={scene.k} />
            </>
          )}
        </svg>
      </div>

      {/* La cortina va por encima del logo: lo tapa hasta que se abre. */}
      {size && scene && !reduce && (
        <div className={styles.curtain}>
          <NorenCurtain w={size.w} h={size.h} k={scene.k} eave={scene.eave} open={ready} />
        </div>
      )}
    </>
  );
}
