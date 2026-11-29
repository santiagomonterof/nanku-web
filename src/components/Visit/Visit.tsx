"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import Bunny from "@/components/brand/Bunny";
import ElasticLine from "@/components/common/ElasticLine";
import RoundedButton from "@/components/common/RoundedButton";
import StickerText from "@/components/common/StickerText";
import { instagramHref, orderHref, site } from "@/data/site";
import ChatMockup from "./ChatMockup";
import OpenStatus from "./OpenStatus";
import styles from "./Visit.module.scss";

/** Sección de pedidos: cómo pedir por WhatsApp, horario y entregas (no hay local). */
export default function Visit() {
  const section = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);

  // Parallax de la foto dentro de su marco.
  const { scrollYProgress: photoProgress } = useScroll({
    target: photo,
    offset: ["start end", "end start"],
  });
  const photoY = useTransform(photoProgress, [0, 1], ["4%", "-4%"]);
  const bunnyRotate = useTransform(photoProgress, [0, 1], [-14, 10]);

  // Borde inferior curvo que se aplana al dejar la sección (descubre el pie).
  const { scrollYProgress: exitProgress } = useScroll({
    target: section,
    offset: ["end end", "end start"],
  });
  const curveHeight = useTransform(exitProgress, [0, 0.9], [56, 0]);

  const instagram = instagramHref();

  return (
    <section id="pedidos" ref={section} className={styles.section}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>
            <span>Pedidos</span>
            <span lang="ja">ご注文</span>
          </p>
          <motion.h2
            className={styles.title}
            initial={{ scale: 0.7, opacity: 0, rotate: -4 }}
            whileInView={{ scale: 1, opacity: 1, rotate: -2 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ type: "spring", stiffness: 220, damping: 13 }}
          >
            <StickerText tone="blue">¡Haz tu</StickerText> <StickerText tone="blue">pedido!</StickerText>
          </motion.h2>
          <OpenStatus className={styles.status} />
        </header>

        <div className={styles.grid}>
          <div className={styles.info}>
            <ElasticLine className={styles.line} />

            <div className={styles.row}>
              <p className={styles.label}>
                Horario
                <span lang="ja">受付時間</span>
              </p>
              <div className={styles.value}>
                <p className={styles.big}>{site.hours.label}</p>
                <p className={styles.big}>
                  {site.hours.open} a {site.hours.close}
                </p>
                <p className={styles.detail}>Horario para recibir pedidos.</p>
              </div>
            </div>

            <ElasticLine className={styles.line} />

            <div className={styles.row}>
              <p className={styles.label}>
                Entregas
                <span lang="ja">お届け</span>
              </p>
              <div className={styles.value}>
                <p className={styles.big}>{site.area}</p>
                <p className={styles.detail}>Coordinamos el día, la hora y el lugar de entrega por WhatsApp.</p>
              </div>
            </div>

            <ElasticLine className={styles.line} />

            <div className={styles.closing}>
              <p className={styles.phrase}>¡No te quedes sin probar nuestras delicias!</p>
              <div className={styles.actions}>
                <RoundedButton href={orderHref()} size="lg">
                  Pedir por WhatsApp
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path
                      d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </RoundedButton>
                {instagram && (
                  <a className={styles.instagram} href={instagram} target="_blank" rel="noopener noreferrer">
                    Instagram · @{site.instagram}
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className={styles.media}>
            {/* Un chat de ejemplo en vez de una foto: no hay local, todo es por WhatsApp. */}
            <motion.div ref={photo} style={{ y: photoY }}>
              <ChatMockup />
            </motion.div>
            <motion.div className={styles.mediaBunny} style={{ rotate: bunnyRotate }} aria-hidden="true">
              <Bunny sticker blink lookAt />
            </motion.div>
          </div>
        </div>
      </div>

      <motion.div className={styles.curve} style={{ height: curveHeight }} aria-hidden="true">
        <div className={styles.curveShape} />
      </motion.div>
    </section>
  );
}
