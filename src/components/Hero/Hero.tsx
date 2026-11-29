"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, type Variants } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Bunny from "@/components/brand/Bunny";
import Heart from "@/components/brand/Heart";
import Wordmark from "@/components/brand/Wordmark";
import { kana } from "@/components/brand/paths";
import StickerText from "@/components/common/StickerText";
import { useAppState } from "@/components/providers/AppState";
import { site } from "@/data/site";
import { LOGO_AFTER_CURTAIN } from "./bakery/curtain";
import HeroFrame from "./HeroFrame";
import styles from "./Hero.module.scss";

/*
 * Inicio: el logo grande al centro, con leve inclinación 3D hacia el cursor,
 * dentro de una panadería japonesa de stickers que se descubre al abrirse el
 * noren de la entrada, y el texto deslizante con los productos abajo.
 */

const pop: Variants = {
  hidden: { scale: 0.4, opacity: 0, y: 40, rotate: -8 },
  shown: (delay: number) => ({
    scale: 1,
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: { delay, type: "spring", stiffness: 220, damping: 15, opacity: { delay, duration: 0.25 } },
  }),
};

const rise: Variants = {
  hidden: { y: 28, opacity: 0 },
  shown: (delay: number) => ({
    y: 0,
    opacity: 1,
    transition: { delay, duration: 1, ease: [0.22, 1, 0.36, 1] },
  }),
};

const marqueeItems: Array<{ text: string; tone: "blue" | "butter" | "blush" }> = [
  { text: "Meron Pan", tone: "blue" },
  { text: "Sata Andagi", tone: "butter" },
  { text: "Karintou", tone: "blush" },
];

function MarqueeTrack() {
  return (
    <>
      {marqueeItems.map((item) => (
        <span key={item.text} className={styles.marqueeItem}>
          <StickerText tone={item.tone}>{item.text}</StickerText>
          <Heart className={styles.marqueeHeart} />
        </span>
      ))}
    </>
  );
}

export default function Hero() {
  const { ready } = useAppState();
  const state = ready ? "shown" : "hidden";
  // El logo aparece cuando el noren de la entrada ya abrió el centro (sin cortina, enseguida).
  const intro = useReducedMotion() ? 0 : LOGO_AFTER_CURTAIN;

  const hero = useRef<HTMLElement>(null);
  const lockup = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLDivElement>(null);
  const firstText = useRef<HTMLDivElement>(null);
  const secondText = useRef<HTMLDivElement>(null);

  // El logo se inclina apenas hacia el cursor, como una tarjeta en 3D.
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 110, damping: 18, mass: 0.6 });
  const rotateY = useSpring(tiltY, { stiffness: 110, damping: 18, mass: 0.6 });

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      tiltY.set((e.clientX / window.innerWidth - 0.5) * 9);
      tiltX.set(-(e.clientY / window.innerHeight - 0.5) * 7);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [tiltX, tiltY]);

  // Texto deslizante infinito que cambia de sentido según la dirección del scroll.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let xPercent = 0;
    let direction = -1;
    let visible = true;

    const tween = gsap.to(slider.current, {
      scrollTrigger: {
        trigger: document.documentElement,
        scrub: 0.25,
        start: 0,
        end: () => window.innerHeight,
        onUpdate: (self) => {
          direction = self.direction * -1;
        },
      },
      x: "-320px",
    });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    if (hero.current) observer.observe(hero.current);

    const tick = (_time: number, deltaTime: number) => {
      if (!visible) return;
      if (xPercent < -100) xPercent = 0;
      else if (xPercent > 0) xPercent = -100;
      gsap.set(firstText.current, { xPercent });
      gsap.set(secondText.current, { xPercent });
      xPercent += 0.045 * direction * (deltaTime / 16.67);
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      observer.disconnect();
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section id="inicio" ref={hero} className={styles.hero}>
      <h1 className="sr-only">
        {site.name} — {site.tagline}
      </h1>

      {/* ── Logo ────────────────────────────────────── */}
      <div className={styles.center}>
        <HeroFrame ready={ready} logo={lockup} />

        <motion.div className={styles.tilt} style={{ rotateX, rotateY }}>
          <div ref={lockup} className={styles.lockup}>
            <motion.div
              className={styles.bunny}
              variants={pop}
              custom={intro + 0.2}
              initial="hidden"
              animate={state}
              whileTap={{ scale: 0.9, rotate: -5 }}
            >
              <div className={styles.bunnyFloat}>
                <Bunny lookAt blink />
              </div>
            </motion.div>

            <div className={styles.word}>
              <Wordmark state={state} delay={intro + 0.45} playful />
            </div>

            <motion.svg
              className={styles.kana}
              viewBox={`0 0 ${kana.width} ${kana.height}`}
              fill="currentColor"
              aria-hidden="true"
              variants={rise}
              custom={intro + 1.05}
              initial="hidden"
              animate={state}
            >
              <path d={kana.d} />
            </motion.svg>
          </div>
        </motion.div>

        {/* <motion.p className={styles.tagline} variants={rise} custom={1.05} initial="hidden" animate={state}>
          <strong>{site.tagline}.</strong> Hechos a mano y a pedido, porque lo bueno toma su tiempo.
        </motion.p> */}
      </div>

      {/* ── Texto deslizante ────────────────────────── */}
      <motion.div
        className={styles.sliderContainer}
        aria-hidden="true"
        initial={{ y: "60%", opacity: 0 }}
        animate={ready ? { y: "0%", opacity: 1 } : { y: "60%", opacity: 0 }}
        transition={{ delay: 0.7, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <div ref={slider} className={styles.slider}>
          <div ref={firstText} className={styles.track}>
            <MarqueeTrack />
          </div>
          <div ref={secondText} className={styles.track}>
            <MarqueeTrack />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
