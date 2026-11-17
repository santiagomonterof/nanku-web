"use client";

import { motion, type Variants } from "motion/react";
import { wordmark } from "./paths";
import { cx } from "@/lib/cx";
import styles from "./Wordmark.module.scss";

type WordmarkProps = {
  className?: string;
  /**
   * Si se pasa, cada letra entra con rebote cuando el estado es "shown".
   * Sin estado, el logotipo se dibuja estático.
   */
  state?: "hidden" | "shown";
  /** Retraso inicial de la entrada, en segundos. */
  delay?: number;
  /** Las letras saltan al pasar el cursor. */
  playful?: boolean;
  title?: string;
};

const letterVariants: Variants = {
  hidden: { y: 70, scale: 0.3, rotate: -10, opacity: 0 },
  shown: ({ i, delay }: { i: number; delay: number }) => ({
    y: 0,
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: {
      delay: delay + i * 0.045,
      type: "spring",
      stiffness: 420,
      damping: 15,
      mass: 0.9,
      opacity: { delay: delay + i * 0.045, duration: 0.15 },
    },
  }),
};

/** Logotipo "NANKURU NAISA" con las letras originales del manual (con sus corazones). */
export default function Wordmark({ className, state, delay = 0, playful = false, title }: WordmarkProps) {
  const pad = 8;
  return (
    <svg
      className={cx(styles.wordmark, className)}
      viewBox={`${-pad} ${-pad} ${wordmark.width + pad * 2} ${wordmark.height + pad * 2}`}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {[0, 1].map((line) => (
        // data-line permite recolocar "NAISA" por CSS (logo secundario, centrado).
        <g key={line} data-line={line + 1}>
          {wordmark.letters.map((letter, i) => {
            if (letter.line !== line) return null;
            return state ? (
              <motion.path
                key={i}
                d={letter.d}
                className={playful ? styles.playful : undefined}
                custom={{ i, delay }}
                variants={letterVariants}
                initial="hidden"
                animate={state}
                whileHover={
                  playful
                    ? {
                        y: -12,
                        rotate: i % 2 === 0 ? -6 : 6,
                        transition: { type: "spring", stiffness: 500, damping: 10 },
                      }
                    : undefined
                }
                style={{ originX: 0.5, originY: 1 }}
              />
            ) : (
              <path key={i} d={letter.d} />
            );
          })}
        </g>
      ))}
    </svg>
  );
}
