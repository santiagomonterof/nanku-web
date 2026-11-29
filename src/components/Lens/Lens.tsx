"use client";

import { useRef, type PointerEvent } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import Heart from "@/components/brand/Heart";
import styles from "./Lens.module.scss";

const SMALL = 54;
const BIG = 440;

type LayerProps = {
  variant: "ja" | "es";
  onTextEnter?: (e: PointerEvent) => void;
  onTextLeave?: (e: PointerEvent) => void;
};

/**
 * Las dos capas comparten exactamente la misma maqueta para que la lente "traduzca" en el sitio:
 * por eso cada línea en español tiene un largo parecido a su línea en japonés.
 * Frase de Okinawa: あまさんむんかみてぃなんくるないさ (Amasan mun kamiti nankuru naisa),
 * "come algo dulce y todo saldrá bien".
 */
function Layer({ variant, onTextEnter, onTextLeave }: LayerProps) {
  const ja = variant === "ja";
  return (
    // Todo el bloque (título, frase y línea chica) activa el círculo mediano.
    <div className={styles.content} onPointerEnter={onTextEnter} onPointerLeave={onTextLeave}>
      <p className={styles.eyebrow}>{ja ? "Proverbio de Okinawa" : "Traducción"}</p>
      <p className={styles.big} lang={ja ? "ja" : undefined}>
        {ja ? (
          <>
            <span>あまさんむんかみてぃ</span>
            <span>なんくるないさ</span>
          </>
        ) : (
          <>
            <span>Come algo dulce y</span>
            <span>todo saldrá bien.</span>
          </>
        )}
      </p>
      <p className={styles.small}>
        {ja ? (
          <span lang="ja-Latn">Amasan mun kamiti nankuru naisa</span>
        ) : (
          <>
            Un poco de dulzura para tu día <Heart className={styles.smallHeart} />
          </>
        )}
      </p>
    </div>
  );
}

/**
 * "Lente traductora": un círculo sigue al cursor y deja ver, dentro,
 * la traducción del proverbio (efecto de máscara con cursor).
 * En táctil, un toque abre o cierra la lente a pantalla completa.
 */
export default function Lens() {
  const section = useRef<HTMLElement>(null);
  const touchOpen = useRef(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const size = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 320, damping: 30, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 320, damping: 30, mass: 0.5 });
  const ssize = useSpring(size, { stiffness: 170, damping: 19, mass: 0.8 });

  const left = useTransform(() => sx.get() - ssize.get() / 2);
  const top = useTransform(() => sy.get() - ssize.get() / 2);
  const maskPosition = useMotionTemplate`${left}px ${top}px`;
  const maskSize = useMotionTemplate`${ssize}px ${ssize}px`;

  const setPoint = (e: PointerEvent) => {
    const rect = section.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setPoint(e);
  };

  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setPoint(e);
    // Aparece directamente bajo el cursor, sin viajar desde la última posición.
    sx.jump(x.get());
    sy.jump(y.get());
    size.set(SMALL);
  };

  const onLeave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    size.set(0);
  };

  const onTextEnter = (e: PointerEvent) => {
    if (e.pointerType === "mouse") size.set(BIG);
  };

  const onTextLeave = (e: PointerEvent) => {
    if (e.pointerType === "mouse") size.set(SMALL);
  };

  const onTap = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    const rect = section.current?.getBoundingClientRect();
    if (!rect) return;
    touchOpen.current = !touchOpen.current;
    if (touchOpen.current) {
      setPoint(e);
      sx.jump(x.get());
      sy.jump(y.get());
      size.set(Math.hypot(rect.width, rect.height) * 2.2);
    } else {
      size.set(0);
    }
  };

  return (
    <section
      ref={section}
      className={styles.lens}
      onPointerMove={onMove}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onPointerUp={onTap}
      aria-label="Proverbio de Okinawa: come algo dulce y todo saldrá bien"
    >
      <div className={styles.base}>
        {/* La zona activa es el texto original (la traducción no recibe el cursor). */}
        <Layer variant="ja" onTextEnter={onTextEnter} onTextLeave={onTextLeave} />
      </div>

      <motion.div
        className={styles.mask}
        style={{
          WebkitMaskPosition: maskPosition,
          maskPosition,
          WebkitMaskSize: maskSize,
          maskSize,
        }}
        aria-hidden="true"
      >
        <Layer variant="es" />
      </motion.div>

      <p className={styles.hint} aria-hidden="true">
        <span className={styles.hintMouse}>Pasa el cursor para traducir</span>
        <span className={styles.hintTouch}>Toca para traducir</span>
      </p>
    </section>
  );
}
