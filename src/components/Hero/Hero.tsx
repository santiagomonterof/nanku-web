"use client";

import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform, type Variants } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Bunny from "@/components/brand/Bunny";
import Heart from "@/components/brand/Heart";
import Wordmark from "@/components/brand/Wordmark";
import { kana } from "@/components/brand/paths";
import StickerText from "@/components/common/StickerText";
import { useAppState } from "@/components/providers/AppState";
import { site } from "@/data/site";
import HeroStickers from "./stickers/HeroStickers";
import styles from "./Hero.module.scss";

const pop: Variants = {
  hidden: { scale: 0.3, opacity: 0 },
  shown: (delay: number) => ({
    scale: 1,
    opacity: 1,
    transition: { delay, type: "spring", stiffness: 260, damping: 16, opacity: { delay, duration: 0.2 } },
  }),
};

const rise: Variants = {
  hidden: { y: 24, opacity: 0 },
  shown: (delay: number) => ({
    y: 0,
    opacity: 1,
    transition: { delay, duration: 0.9, ease: [0.22, 1, 0.36, 1] },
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

const lerp = (a: number, b: number, t: number) => a * (1 - t) + b * t;

export default function Hero() {
  const { ready } = useAppState();
  const state = ready ? "shown" : "hidden";

  const hero = useRef<HTMLElement>(null);
  const slider = useRef<HTMLDivElement>(null);
  const firstText = useRef<HTMLDivElement>(null);
  const secondText = useRef<HTMLDivElement>(null);
  const planeNear = useRef<HTMLDivElement>(null);
  const planeFar = useRef<HTMLDivElement>(null);

  // Parallax al hacer scroll: el logo baja más lento, los stickers suben.
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const lockupY = useTransform(scrollYProgress, [0, 1], ["0vh", "20vh"]);
  const nearY = useTransform(scrollYProgress, [0, 1], ["0vh", "-16vh"]);
  const farY = useTransform(scrollYProgress, [0, 1], ["0vh", "-7vh"]);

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

  // Los stickers siguen al cursor en dos planos de profundidad.
  useEffect(() => {
    const el = hero.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const planes: Array<[HTMLDivElement | null, number]> = [
      [planeNear.current, 26],
      [planeFar.current, 11],
    ];
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId: number | null = null;

    const render = () => {
      current.x = lerp(current.x, target.x, 0.07);
      current.y = lerp(current.y, target.y, 0.07);
      for (const [plane, depth] of planes) {
        if (plane) gsap.set(plane, { x: current.x * depth, y: current.y * depth });
      }
      const moving = Math.abs(current.x - target.x) > 0.001 || Math.abs(current.y - target.y) > 0.001;
      rafId = moving ? requestAnimationFrame(render) : null;
    };

    const onMove = (e: MouseEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * -2;
      target.y = (e.clientY / window.innerHeight - 0.5) * -2;
      if (rafId === null) rafId = requestAnimationFrame(render);
    };

    el.addEventListener("mousemove", onMove);
    return () => {
      el.removeEventListener("mousemove", onMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section id="inicio" ref={hero} className={styles.hero}>
      <h1 className="sr-only">
        {site.name} — {site.tagline}
      </h1>

      {/* ── Logo, con los stickers de la cafetería alrededor ── */}
      <div className={styles.center}>
        <HeroStickers state={state} nearRef={planeNear} farRef={planeFar} nearY={nearY} farY={farY} />
        <motion.div className={styles.lockup} style={{ y: lockupY }}>
          <motion.div
            className={styles.bunny}
            variants={pop}
            custom={0.15}
            initial="hidden"
            animate={state}
            whileTap={{ scale: 0.9, rotate: -5 }}
          >
            <div className={styles.bunnyFloat}>
              <Bunny lookAt blink />
            </div>
          </motion.div>

          <div className={styles.word}>
            <Wordmark state={state} delay={0.35} playful />
          </div>

          <motion.svg
            className={styles.kana}
            viewBox={`0 0 ${kana.width} ${kana.height}`}
            fill="currentColor"
            aria-hidden="true"
            variants={rise}
            custom={0.95}
            initial="hidden"
            animate={state}
          >
            <path d={kana.d} />
          </motion.svg>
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
