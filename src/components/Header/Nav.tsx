"use client";

import { useState, type MouseEvent } from "react";
import { motion, type Variants } from "motion/react";
import Bunny from "@/components/brand/Bunny";
import { instagramHref, navItems, orderHref, site } from "@/data/site";
import styles from "./Nav.module.scss";

const EASE = [0.76, 0, 0.24, 1] as const;

const menuSlide: Variants = {
  initial: { x: "calc(100% + 100px)" },
  enter: { x: "0%", transition: { duration: 0.8, ease: EASE } },
  exit: { x: "calc(100% + 100px)", transition: { duration: 0.8, ease: EASE } },
};

const linkSlide: Variants = {
  initial: { x: 80 },
  enter: (i: number) => ({ x: 0, transition: { duration: 0.8, ease: EASE, delay: 0.05 * i } }),
  exit: (i: number) => ({ x: 80, transition: { duration: 0.8, ease: EASE, delay: 0.05 * i } }),
};

const indicatorScale: Variants = {
  open: { scale: 1, transition: { duration: 0.3 } },
  closed: { scale: 0, transition: { duration: 0.4 } },
};

// Borde izquierdo del panel: entra curvo y se endereza.
const curve: Variants = {
  initial: { d: "M100 0 L100 100 Q-100 50 100 0" },
  enter: { d: "M100 0 L100 100 Q100 50 100 0", transition: { duration: 1, ease: EASE } },
  exit: { d: "M100 0 L100 100 Q-100 50 100 0", transition: { duration: 0.8, ease: EASE } },
};

const backdrop: Variants = {
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: 0.5 } },
  exit: { opacity: 0, transition: { duration: 0.5, delay: 0.2 } },
};

const items = [{ label: "Inicio", ja: "ホーム", href: "#inicio" }, ...navItems];

type NavProps = {
  onNavigate: (e: MouseEvent<HTMLAnchorElement>, href: string) => void;
  onClose: () => void;
};

export default function Nav({ onNavigate, onClose }: NavProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const instagram = instagramHref();
  const order = orderHref();

  return (
    <>
      <motion.div
        className={styles.backdrop}
        variants={backdrop}
        initial="initial"
        animate="enter"
        exit="exit"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.aside
        id="menu-lateral"
        className={styles.menu}
        variants={menuSlide}
        initial="initial"
        animate="enter"
        exit="exit"
        aria-label="Menú"
        data-lenis-prevent
      >
        <div className={styles.body}>
          <nav className={styles.nav} aria-label="Secciones" onMouseLeave={() => setSelected(null)}>
            <div className={styles.header}>
              <p>Menú</p>
              <p lang="ja">メニュー</p>
            </div>
            {items.map((item, i) => (
              <motion.div
                key={item.href}
                className={styles.link}
                custom={i}
                variants={linkSlide}
                initial="initial"
                animate="enter"
                exit="exit"
                onMouseEnter={() => setSelected(item.href)}
              >
                <motion.span
                  className={styles.indicator}
                  variants={indicatorScale}
                  animate={selected === item.href ? "open" : "closed"}
                  aria-hidden="true"
                />
                <a href={item.href} onClick={(e) => onNavigate(e, item.href)}>
                  {item.label}
                </a>
                <span className={styles.linkJa} lang="ja" aria-hidden="true">
                  {item.ja}
                </span>
              </motion.div>
            ))}
          </nav>

          <motion.div
            className={styles.footer}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.45, duration: 0.6 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            <div className={styles.footerBunny}>
              <Bunny fill="var(--brown)" line="var(--cream)" blink />
            </div>
            <div className={styles.footerInfo}>
              <p className={styles.footerLabel}>Horario</p>
              <p>
                {site.hours.label} · {site.hours.open} a {site.hours.close}
              </p>
              <div className={styles.footerLinks}>
                <a href={order} onClick={order.startsWith("#") ? (e) => onNavigate(e, order) : undefined} {...(order.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  Hacer un pedido
                </a>
                {instagram && (
                  <a href={instagram} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        <svg className={styles.curve} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <motion.path variants={curve} initial="initial" animate="enter" exit="exit" />
        </svg>
      </motion.aside>
    </>
  );
}
