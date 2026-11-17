"use client";

import { Fragment, useRef, type ElementType } from "react";
import { motion, useInView, type Variants } from "motion/react";
import { cx } from "@/lib/cx";
import styles from "./RevealWords.module.scss";

type RevealWordsProps = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Retraso inicial, en segundos. */
  delay?: number;
  /** Separación entre palabras, en segundos. */
  stagger?: number;
};

const slideUp: Variants = {
  initial: { y: "115%" },
  open: (delay: number) => ({
    y: "0%",
    transition: { duration: 0.8, delay, ease: [0.33, 1, 0.68, 1] },
  }),
  closed: { y: "115%", transition: { duration: 0.4 } },
};

/**
 * Titular que entra palabra por palabra desde una máscara
 * cuando aparece en pantalla.
 */
export default function RevealWords({ text, as: Tag = "h2", className, delay = 0, stagger = 0.045 }: RevealWordsProps) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const words = text.split(" ");

  return (
    <Tag ref={ref} className={cx(styles.reveal, className)} aria-label={text}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className={styles.mask} aria-hidden="true">
            <motion.span
              className={styles.word}
              variants={slideUp}
              custom={delay + i * stagger}
              initial="initial"
              animate={isInView ? "open" : "closed"}
            >
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
