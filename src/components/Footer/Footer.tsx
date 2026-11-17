"use client";

import { useRef, type MouseEvent } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import Bunny from "@/components/brand/Bunny";
import Heart from "@/components/brand/Heart";
import Magnetic from "@/components/common/Magnetic";
import RoundedButton from "@/components/common/RoundedButton";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { instagramHref, mapsHref, navItems, orderHref, site } from "@/data/site";
import styles from "./Footer.module.scss";

/**
 * Pie "pegado": el contenido está fijo al fondo de la ventana y la sección
 * anterior lo va destapando al subir (recorte con clip-path).
 */
export default function Footer() {
  const wrap = useRef<HTMLElement>(null);
  const { scrollTo } = useScrollApi();

  const { scrollYProgress } = useScroll({
    target: wrap,
    offset: ["start end", "end end"],
  });
  const giantX = useTransform(scrollYProgress, [0, 1], ["-7%", "0%"]);
  const bunnyRotate = useTransform(scrollYProgress, [0, 1], [-18, 0]);
  const bunnyY = useTransform(scrollYProgress, [0, 1], ["30%", "0%"]);

  const instagram = instagramHref();
  const hasWhatsapp = Boolean(site.whatsapp);

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollTo(href);
  };

  return (
    <footer ref={wrap} className={styles.footer}>
      <div className={styles.fixed}>
        <div className={styles.content}>
          <div className={styles.head}>
            <motion.div className={styles.bunny} style={{ rotate: bunnyRotate, y: bunnyY }} aria-hidden="true">
              <Bunny fill="var(--brown)" line="var(--cream)" blink lookAt />
            </motion.div>
            <h2 className={styles.headline}>¡Te esperamos!</h2>
          </div>

          <div className={styles.top}>
            <div className={styles.cta}>
              <p className={styles.sub}>Ven por tu meron pan recién horneado. Todo va a estar bien.</p>
              <RoundedButton href={orderHref()} variant="blush" size="lg">
                Hacer un pedido
              </RoundedButton>
            </div>

            <div className={styles.columns}>
              <nav className={styles.column} aria-label="Secciones">
                <h3>Secciones</h3>
                <ul>
                  {navItems.map((item) => (
                    <li key={item.href}>
                      <a href={item.href} onClick={(e) => go(e, item.href)}>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className={styles.column}>
                <h3>Horario</h3>
                <p>{site.hours.label}</p>
                <p>
                  {site.hours.open} a {site.hours.close}
                </p>
              </div>

              <div className={styles.column}>
                <h3>Dirección</h3>
                <p>{site.address.line1}</p>
                <p className={styles.soft}>{site.address.line2}</p>
                <a className={styles.inlineLink} href={mapsHref()} target="_blank" rel="noopener noreferrer">
                  Cómo llegar
                </a>
              </div>

              {(hasWhatsapp || instagram) && (
                <div className={styles.column}>
                  <h3>Contacto</h3>
                  <ul>
                    {hasWhatsapp && (
                      <li>
                        <a href={orderHref()} target="_blank" rel="noopener noreferrer">
                          WhatsApp
                        </a>
                      </li>
                    )}
                    {instagram && (
                      <li>
                        <a href={instagram} target="_blank" rel="noopener noreferrer">
                          Instagram
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className={styles.giantWrap} aria-hidden="true">
            <motion.p className={styles.giant} style={{ x: giantX }}>
              Nankuru Naisa
            </motion.p>
          </div>

          <div className={styles.bottom}>
            <p>
              © {site.year} {site.name} · <span lang="ja">{site.nameJa}</span>
            </p>
            <p className={styles.made}>
              Hecho con <Heart className={styles.madeHeart} /> y mucha calma
            </p>
            <Magnetic strength={0.3}>
              <a href="#inicio" className={styles.toTop} onClick={(e) => go(e, "#inicio")}>
                Volver arriba
                <svg viewBox="0 0 14 16" width="12" height="14" aria-hidden="true">
                  <path
                    d="M7 15V2M1.5 7 7 1.5 12.5 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </footer>
  );
}
