"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform, type Variants } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Bunny from "@/components/brand/Bunny";
import Heart from "@/components/brand/Heart";
import Wordmark from "@/components/brand/Wordmark";
import { kana } from "@/components/brand/paths";
import StickerText from "@/components/common/StickerText";
import { useAppState } from "@/components/providers/AppState";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { site } from "@/data/site";
import { cx } from "@/lib/cx";
import HeroSky from "./HeroSky";
import Petals from "./Petals";
import styles from "./Hero.module.scss";

/*
 * Inicio: el logo grande al centro sobre un cielo de acuarela que fluye
 * (WebGL) y pétalos de sakura. Al bajar, el inicio queda fijo y se aleja como
 * una tarjeta mientras la siguiente sección sube por encima.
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
  const { scrollTo } = useScrollApi();
  const state = ready ? "shown" : "hidden";

  const wrap = useRef<HTMLElement>(null);
  const slider = useRef<HTMLDivElement>(null);
  const firstText = useRef<HTMLDivElement>(null);
  const secondText = useRef<HTMLDivElement>(null);

  // Salida: el inicio queda fijo y se aleja (más chico, inclinado, con
  // esquinas redondas y algo más oscuro) mientras la sección siguiente lo tapa.
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const heroRotate = useTransform(scrollYProgress, [0, 1], [0, -3]);
  const heroRadius = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const shade = useTransform(scrollYProgress, [0, 1], [0, 0.42]);
  const lockupY = useTransform(scrollYProgress, [0, 1], ["0vh", "9vh"]);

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
    if (wrap.current) observer.observe(wrap.current);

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
    <section id="inicio" ref={wrap} className={styles.wrap}>
      <motion.div className={styles.hero} style={{ scale: heroScale, rotate: heroRotate, borderRadius: heroRadius }}>
        <h1 className="sr-only">
          {site.name} — {site.tagline}
        </h1>

        <HeroSky ready={ready} className={styles.sky} />
        <Petals active={ready} className={styles.petals} />

        {/* ── Logo ────────────────────────────────────── */}
        <div className={styles.center}>
          <motion.div className={styles.tilt} style={{ rotateX, rotateY, y: lockupY }}>
            <div className={styles.lockup}>
              <motion.div
                className={styles.bunny}
                variants={pop}
                custom={0.2}
                initial="hidden"
                animate={state}
                whileTap={{ scale: 0.9, rotate: -5 }}
              >
                <div className={styles.bunnyFloat}>
                  <Bunny lookAt blink />
                </div>
              </motion.div>

              <div className={styles.word}>
                <Wordmark state={state} delay={0.45} playful />
              </div>

              <motion.svg
                className={styles.kana}
                viewBox={`0 0 ${kana.width} ${kana.height}`}
                fill="currentColor"
                aria-hidden="true"
                variants={rise}
                custom={1.05}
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

        {/* ── Detalles editoriales a los costados ──────── */}
        <motion.p className={cx(styles.side, styles.sideLeft)} lang="ja" variants={rise} custom={1.25} initial="hidden" animate={state}>
          手作りの日本のお菓子
        </motion.p>
        <motion.p className={cx(styles.side, styles.sideRight)} variants={rise} custom={1.35} initial="hidden" animate={state}>
          Hecho a mano · A pedido · Santa Cruz
        </motion.p>

        {/* ── Sello giratorio que invita a bajar ───────── */}
        <motion.button
          type="button"
          className={styles.badge}
          onClick={() => scrollTo("#concepto")}
          aria-label="Bajar a conocer Nankuru Naisa"
          variants={pop}
          custom={1.4}
          initial="hidden"
          animate={state}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
        >
          <svg className={styles.badgeRing} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <defs>
              <path id="hero-badge-path" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" />
            </defs>
            <text className={styles.badgeText}>
              <textPath href="#hero-badge-path" textLength="268" lengthAdjust="spacing">
                Desliza ♥ Desliza ♥ Desliza ♥
              </textPath>
            </text>
          </svg>
          <svg className={styles.badgeArrow} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12 4v15m-6-6 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.button>

        {/* ── Cinta con los productos (texto deslizante) ── */}
        <motion.div
          className={styles.ribbon}
          aria-hidden="true"
          initial={{ y: "160%" }}
          animate={ready ? { y: "0%" } : { y: "160%" }}
          transition={{ delay: 0.85, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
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

        {/* Se oscurece un poco al alejarse. */}
        <motion.div className={styles.shade} style={{ opacity: shade }} aria-hidden="true" />
      </motion.div>
    </section>
  );
}
