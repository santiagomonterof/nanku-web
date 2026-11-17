"use client";

import { useRef, useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Bunny from "@/components/brand/Bunny";
import Heart from "@/components/brand/Heart";
import RevealWords from "@/components/common/RevealWords";
import styles from "./Loyalty.module.scss";

const TOTAL = 10;

// Inclinación fija de cada sello: se ve estampado a mano, pero es determinista.
const TILT = [-8, 6, -4, 9, -6, 5, -9, 4, -5, 7];

// Estrella del distintivo "¡Regalo!".
const BADGE_POINTS = Array.from({ length: 32 }, (_, i) => {
  const radius = i % 2 === 0 ? 50 : 43.5;
  const angle = (i / 32) * Math.PI * 2 - Math.PI / 2;
  return `${(50 + Math.cos(angle) * radius).toFixed(2)},${(50 + Math.sin(angle) * radius).toFixed(2)}`;
}).join(" ");

// Corazones que salen disparados al completar la tarjeta.
const BURST = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2 + 0.3;
  const distance = 46 + (i % 3) * 9;
  return {
    x: `${(Math.cos(angle) * distance).toFixed(1)}%`,
    y: `${(Math.sin(angle) * distance * 0.8).toFixed(1)}%`,
    size: 16 + (i % 4) * 7,
    delay: (i % 5) * 0.04,
  };
});

/**
 * Tarjeta de fidelización interactiva: se inclina en 3D con el cursor
 * y los sellos aparecen uno a uno a medida que se hace scroll.
 */
export default function Loyalty() {
  const container = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [stamps, setStamps] = useState(0);

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.floor(((value - 0.06) / 0.78) * (TOTAL + 1));
    setStamps(Math.max(0, Math.min(TOTAL, next)));
  });

  const rotateZ = useTransform(scrollYProgress, [0, 1], [-7, 4]);
  const floatY = useTransform(scrollYProgress, [0, 1], ["3%", "-3%"]);

  const rotateX = useSpring(0, { stiffness: 170, damping: 16 });
  const rotateY = useSpring(0, { stiffness: 170, damping: 16 });
  const glareX = useTransform(rotateY, [-10, 10], ["-35%", "35%"]);
  const glareY = useTransform(rotateX, [-9, 9], ["35%", "-35%"]);

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const rect = card.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(Math.max(-10, Math.min(10, px * 20)));
    rotateX.set(Math.max(-9, Math.min(9, py * -18)));
  };

  const onLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const complete = stamps === TOTAL;

  return (
    <section id="fidelidad" ref={container} className={styles.section}>
      <div className={styles.sticky}>
        <div className={styles.inner}>
          <div className={styles.text}>
            <p className={styles.eyebrow}>
              <span>Fidelidad</span>
              <span lang="ja">ポイントカード</span>
            </p>
            <RevealWords as="h2" text="Cada compra suma una sonrisa" className={styles.title} />
            <p className={styles.lead}>
              Por cada compra, recibe una marca en tu tarjeta. Completa todos los espacios y disfruta de un
              producto de regalo.
            </p>

            <div className={styles.counter}>
              <p className={styles.count} aria-label={`${stamps} de ${TOTAL} sellos`}>
                <span className={styles.countNumber}>{String(stamps).padStart(2, "0")}</span>
                <span className={styles.countTotal}>/ {TOTAL}</span>
              </p>
              <p className={styles.counterHint}>
                {complete ? "¡Tarjeta completa! Tu regalo te espera." : "Sigue bajando para sellar tu tarjeta."}
              </p>
            </div>
          </div>

          <div className={styles.scene} onPointerMove={onMove} onPointerLeave={onLeave} aria-hidden="true">
            <motion.div className={styles.cardFloat} style={{ rotate: rotateZ, y: floatY }}>
              <motion.div ref={card} className={styles.card} style={{ rotateX, rotateY }}>
                <p className={styles.cardTitle}>
                  Tarjeta de
                  <br />
                  fidelización
                </p>

                <ol className={styles.slots}>
                  {TILT.map((tilt, i) => (
                    <li key={i} className={styles.slot}>
                      <AnimatePresence>
                        {i < stamps && (
                          <motion.span
                            key="stamp"
                            className={styles.stamp}
                            initial={{ scale: 2.4, opacity: 0, rotate: tilt - 28 }}
                            animate={{ scale: 1, opacity: 1, rotate: tilt }}
                            exit={{ scale: 0.3, opacity: 0, transition: { duration: 0.18 } }}
                            transition={{ type: "spring", stiffness: 430, damping: 17 }}
                          >
                            <Bunny />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </li>
                  ))}
                </ol>

                <p className={styles.cardFoot}>
                  Por cada compra, recibe una marca en tu tarjeta.
                  <br />
                  Completa todos los espacios y disfruta de un producto de regalo.
                </p>

                <motion.span className={styles.glare} style={{ x: glareX, y: glareY }} />
              </motion.div>

              <AnimatePresence>
                {complete && (
                  <motion.div
                    key="badge"
                    className={styles.badge}
                    initial={{ scale: 0, rotate: -60 }}
                    animate={{ scale: 1, rotate: 12 }}
                    exit={{ scale: 0, rotate: 40, transition: { duration: 0.2 } }}
                    transition={{ type: "spring", stiffness: 300, damping: 13, delay: 0.15 }}
                  >
                    <svg viewBox="0 0 100 100" className={styles.badgeStar}>
                      <polygon points={BADGE_POINTS} />
                    </svg>
                    <span className={styles.badgeText}>
                      ¡Regalo!
                      <Heart className={styles.badgeHeart} />
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <AnimatePresence>
              {complete &&
                BURST.map((heart, i) => (
                  <motion.span
                    key={i}
                    className={styles.burst}
                    style={{ width: heart.size }}
                    initial={{ x: "0%", y: "0%", scale: 0, opacity: 0 }}
                    animate={{
                      x: heart.x,
                      y: heart.y,
                      scale: [0, 1.2, 1],
                      opacity: [0, 1, 1, 0],
                    }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    transition={{ duration: 1.4, delay: heart.delay, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Heart />
                  </motion.span>
                ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
