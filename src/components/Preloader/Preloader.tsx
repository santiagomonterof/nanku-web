"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import Bunny from "@/components/brand/Bunny";
import { useAppState } from "@/components/providers/AppState";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import styles from "./Preloader.module.scss";

const words: Array<{ text: string; lang: "ja" | "es" }> = [
  { text: "いらっしゃいませ", lang: "ja" },
  { text: "Bienvenidos", lang: "es" },
  { text: "メロンパン", lang: "ja" },
  { text: "サーターアンダギー", lang: "ja" },
  { text: "かりんとう", lang: "ja" },
  { text: "なんくる-ないさ-", lang: "ja" },
];

const EASE = [0.76, 0, 0.24, 1] as const;
const FIRST_WORD_MS = 850;
const WORD_MS = 170;
const HOLD_MS = 520;
const TOTAL_MS = FIRST_WORD_MS + WORD_MS * (words.length - 2) + HOLD_MS;

const slideUp: Variants = {
  initial: { y: "0%" },
  exit: { y: "-100%", transition: { duration: 0.85, ease: EASE, delay: 0.2 } },
};

const fade: Variants = {
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: 0.6, delay: 0.1 } },
  exit: { opacity: 0, y: -40, transition: { duration: 0.35, ease: "easeIn" } },
};

// La cortina cuelga una "panza" que se aplana mientras sube.
const curve: Variants = {
  initial: { d: "M0 0 L100 0 Q50 100 0 0" },
  exit: { d: "M0 0 L100 0 Q50 0 0 0", transition: { duration: 0.75, ease: EASE, delay: 0.3 } },
};

function Curtain() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index === words.length - 1) return;
    const timer = setTimeout(() => setIndex(index + 1), index === 0 ? FIRST_WORD_MS : WORD_MS);
    return () => clearTimeout(timer);
  }, [index]);

  const word = words[index];

  return (
    <motion.div className={styles.preloader} data-preloader variants={slideUp} initial="initial" exit="exit" aria-hidden="true">
      <motion.div className={styles.content} variants={fade} initial="initial" animate="enter" exit="exit">
        <span className={styles.bunny}>
          <Bunny fill="var(--brown)" line="var(--cream)" blink />
        </span>
        <p className={styles.word} lang={word.lang}>
          {word.text}
        </p>
      </motion.div>
      <svg className={styles.curve} viewBox="0 0 100 100" preserveAspectRatio="none">
        <motion.path variants={curve} initial="initial" exit="exit" />
      </svg>
    </motion.div>
  );
}

/**
 * Pantalla de carga: palabras que cambian rápido y una cortina que sube
 * con el borde curvo. Mientras está visible, el scroll queda bloqueado.
 */
export default function Preloader() {
  const [isLoading, setIsLoading] = useState(true);
  const { setReady } = useAppState();
  const { lock, unlock, scrollTo } = useScrollApi();

  useEffect(() => {
    if (!isLoading) return;
    lock();
    return unlock;
  }, [isLoading, lock, unlock]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => {
        setIsLoading(false);
        setReady(true);
        // Si se llegó con un ancla (/#productos), respetarla al terminar la carga.
        const id = window.location.hash.slice(1);
        const target = id ? document.getElementById(id) : null;
        if (target) setTimeout(() => scrollTo(target), 900);
      },
      reduce ? 400 : TOTAL_MS,
    );
    return () => clearTimeout(timer);
  }, [setReady, scrollTo]);

  return <AnimatePresence mode="wait">{isLoading && <Curtain key="preloader" />}</AnimatePresence>;
}
