"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Bunny from "@/components/brand/Bunny";
import Magnetic from "@/components/common/Magnetic";
import { useAppState } from "@/components/providers/AppState";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { navItems, site } from "@/data/site";
import { cx } from "@/lib/cx";
import Nav from "./Nav";
import styles from "./Header.module.scss";

export default function Header() {
  const [isActive, setIsActive] = useState(false);
  const burgerWrap = useRef<HTMLDivElement>(null);
  const { ready } = useAppState();
  const { lock, unlock, scrollTo } = useScrollApi();

  // En escritorio el botón de menú aparece recién al dejar atrás el hero.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const el = burgerWrap.current;
      if (!el) return;
      gsap.set(el, { scale: 0 });
      const trigger = ScrollTrigger.create({
        trigger: document.documentElement,
        start: 0,
        end: () => window.innerHeight * 0.55,
        onLeave: () => gsap.to(el, { scale: 1, duration: 0.25, ease: "power1.out" }),
        onEnterBack: () => {
          gsap.to(el, { scale: 0, duration: 0.25, ease: "power1.out" });
          setIsActive(false);
        },
      });
      return () => trigger.kill();
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (!isActive) return;
    lock();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsActive(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [isActive, lock, unlock]);

  const navigate = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setIsActive(false);
    scrollTo(href);
  };

  return (
    <>
      <motion.header
        className={styles.header}
        initial={{ y: -24, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : { y: -24, opacity: 0 }}
        transition={{ duration: 0.8, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <a href="#inicio" className={styles.brand} onClick={(e) => navigate(e, "#inicio")} aria-label="Nankuru Naisa, ir al inicio">
          <span className={styles.brandIcon}>
            <Bunny />
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandJa} lang="ja">
              {site.nameJa}
            </span>
            <span className={styles.brandTag}>{site.tagline}</span>
          </span>
        </a>

        <nav className={styles.nav} aria-label="Principal">
          {navItems.map((item) => (
            <Magnetic key={item.href} strength={0.25}>
              <a href={item.href} className={styles.el} onClick={(e) => navigate(e, item.href)}>
                {item.label}
                <span className={styles.indicator} aria-hidden="true" />
              </a>
            </Magnetic>
          ))}
        </nav>
      </motion.header>

      <div ref={burgerWrap} className={styles.burgerWrap}>
        <Magnetic strength={0.3}>
          <button
            type="button"
            className={cx(styles.burgerButton, isActive && styles.burgerActive)}
            onClick={() => setIsActive((v) => !v)}
            aria-expanded={isActive}
            aria-controls="menu-lateral"
            aria-label={isActive ? "Cerrar menú" : "Abrir menú"}
          >
            <span className={styles.burger} aria-hidden="true" />
          </button>
        </Magnetic>
      </div>

      <AnimatePresence mode="wait">
        {isActive && <Nav key="nav" onNavigate={navigate} onClose={() => setIsActive(false)} />}
      </AnimatePresence>
    </>
  );
}
