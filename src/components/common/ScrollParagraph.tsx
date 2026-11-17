"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cx } from "@/lib/cx";
import styles from "./ScrollParagraph.module.scss";

export type ParagraphSegment = { text: string; accent?: boolean };

type ScrollParagraphProps = {
  segments: ParagraphSegment[];
  className?: string;
};

/**
 * Párrafo que se "enciende" letra por letra a medida que se hace scroll:
 * cada carácter tiene una sombra tenue debajo y su opacidad sigue al progreso.
 */
export default function ScrollParagraph({ segments, className }: ScrollParagraphProps) {
  const container = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start 0.88", "start 0.22"],
  });

  const words = segments.flatMap((segment) =>
    segment.text
      .split(" ")
      .filter(Boolean)
      .map((text) => ({ text, accent: Boolean(segment.accent) })),
  );
  const fullText = segments.map((s) => s.text).join(" ");

  return (
    <p ref={container} className={cx(styles.paragraph, className)}>
      <span className="sr-only">{fullText}</span>
      {words.map((word, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return (
          <Word key={i} progress={scrollYProgress} range={[start, end]} accent={word.accent}>
            {word.text}
          </Word>
        );
      })}
    </p>
  );
}

type WordProps = {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  accent: boolean;
};

function Word({ children, progress, range, accent }: WordProps) {
  const chars = Array.from(children);
  const step = (range[1] - range[0]) / chars.length;

  return (
    <span className={cx(styles.word, accent && styles.accent)} aria-hidden="true">
      {chars.map((char, i) => (
        <Char key={i} progress={progress} range={[range[0] + i * step, range[0] + (i + 1) * step]}>
          {char}
        </Char>
      ))}
    </span>
  );
}

type CharProps = {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
};

function Char({ children, progress, range }: CharProps) {
  const opacity = useTransform(progress, range, [0, 1]);
  return (
    <span className={styles.char}>
      <span className={styles.shadow}>{children}</span>
      <motion.span style={{ opacity }}>{children}</motion.span>
    </span>
  );
}
