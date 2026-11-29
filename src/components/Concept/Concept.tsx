"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, type Variants } from "motion/react";
import Bunny from "@/components/brand/Bunny";
import RevealWords from "@/components/common/RevealWords";
import { site } from "@/data/site";
import { cx } from "@/lib/cx";
import MeronPan from "./MeronPan";
import ValuesDeck from "./ValuesDeck";
import styles from "./Concept.module.scss";

const steps = ["Masa hecha a mano", "Reposa sin apuro", "Al horno, con paciencia"] as const;

/** Tiempo de horno que cuenta el temporizador, en segundos. */
const BAKE_SECONDS = 15 * 60;

/**
 * Etapas según el progreso del scroll dentro de la sección:
 * 0 espera · 1 masa · 2 reposo · 3 horno · 4 listo.
 */
const STAGES = [0.1, 0.36, 0.6, 0.92];
const OVEN_START = STAGES[2];
const OVEN_END = STAGES[3];

const stageFor = (progress: number) => STAGES.filter((limit) => progress >= limit).length;

const formatTime = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

const stepVariants: Variants = {
  hidden: { opacity: 0, scale: 0.6, rotate: 0, y: 14 },
  shown: (i: number) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    // Todos inclinados hacia el mismo lado y cada vez menos: forman una diagonal
    // y el de abajo nunca se acerca al de arriba.
    rotate: [-2.5, -2, -1.5][i] ?? 0,
    transition: { type: "spring", stiffness: 420, damping: 16 },
  }),
};

/**
 * Concepto contado como una horneada (inspirado en Phin Phin, Awwwards 2026):
 * la sección queda fija mientras se hace scroll, aparecen los tres pasos,
 * el meron pan crece y se dora, y el temporizador cuenta el tiempo de horno.
 */
export default function Concept() {
  const bake = useRef<HTMLDivElement>(null);
  const timer = useRef<HTMLSpanElement>(null);
  const [stage, setStage] = useState(0);

  const { scrollYProgress } = useScroll({
    target: bake,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    // React ignora el cambio si la etapa es la misma: solo re-renderiza 4 veces en toda la sección.
    setStage(stageFor(value));

    // El temporizador se escribe directo en el DOM: cambia en cada cuadro de scroll.
    if (timer.current) {
      const oven = Math.min(1, Math.max(0, (value - OVEN_START) / (OVEN_END - OVEN_START)));
      timer.current.textContent = formatTime(Math.round(BAKE_SECONDS * (1 - oven)));
    }
  });

  const done = stage >= 4;

  return (
    <section id="concepto" className={styles.concept}>
      <div ref={bake} className={styles.bake}>
        <div className={styles.sticky}>
          <div className={styles.text}>
            <p className={styles.eyebrow}>
              <span>Concepto</span>
              <span lang="ja">コンセプト</span>
            </p>

            <RevealWords as="h2" text="Un buen meron pan toma su tiempo." className={styles.title} />

            <ol className={styles.steps}>
              {steps.map((step, i) => (
                <motion.li
                  key={step}
                  className={cx(styles.step, stage === i + 1 && styles.stepActive)}
                  variants={stepVariants}
                  custom={i}
                  initial="hidden"
                  animate={stage > i ? "shown" : "hidden"}
                >
                  <span className={styles.stepNumber}>0{i + 1}</span>
                  {step}
                </motion.li>
              ))}
            </ol>

            <motion.p
              className={styles.hint}
              animate={{ opacity: stage === 0 ? 1 : 0 }}
              transition={{ duration: 0.4 }}
              aria-hidden="true"
            >
              Baja para hornear
              <svg viewBox="0 0 14 16" width="11" height="13">
                <path
                  d="M7 1v13M1.5 9 7 14.5 12.5 9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.p>
          </div>

          <div className={styles.scene} aria-hidden="true">
            <MeronPan progress={scrollYProgress} done={done} />

            <motion.p
              className={styles.oven}
              initial={false}
              animate={stage >= 3 ? { opacity: 1, y: 0, rotate: -6 } : { opacity: 0, y: 10, rotate: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
            >
              Horno · 180 °C
            </motion.p>

            <div className={cx(styles.timer, stage === 3 && styles.timerRunning, done && styles.timerDone)}>
              <span ref={timer} className={done ? styles.hidden : undefined}>
                {formatTime(BAKE_SECONDS)}
              </span>
              {done && <span className={styles.ready}>¡Listo!</span>}
            </div>

            <AnimatePresence>
              {done && (
                <motion.div
                  key="bunny"
                  className={styles.bunny}
                  initial={{ opacity: 0, y: 40, rotate: -12 }}
                  animate={{ opacity: 1, y: 0, rotate: -4 }}
                  exit={{ opacity: 0, y: 30, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", stiffness: 320, damping: 15, delay: 0.15 }}
                >
                  <div className={styles.bunnyIcon}>
                    <Bunny sticker blink />
                  </div>
                  <p className={styles.bubble}>
                    <span lang="ja">{site.nameJa}</span>
                    Todo salió bien
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <ValuesDeck />
    </section>
  );
}
