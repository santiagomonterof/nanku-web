"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import Bunny from "@/components/brand/Bunny";
import ElasticLine from "@/components/common/ElasticLine";
import RoundedButton from "@/components/common/RoundedButton";
import StickerText from "@/components/common/StickerText";
import { instagramHref, mapsHref, orderHref, site } from "@/data/site";
import sign from "@/assets/images/sign.jpg";
import OpenStatus from "./OpenStatus";
import styles from "./Visit.module.scss";

export default function Visit() {
  const section = useRef<HTMLElement>(null);
  const photo = useRef<HTMLDivElement>(null);

  // Parallax de la foto dentro de su marco.
  const { scrollYProgress: photoProgress } = useScroll({
    target: photo,
    offset: ["start end", "end start"],
  });
  const photoY = useTransform(photoProgress, [0, 1], ["-9%", "9%"]);
  const bunnyRotate = useTransform(photoProgress, [0, 1], [-14, 10]);

  // Borde inferior curvo que se aplana al dejar la sección (descubre el pie).
  const { scrollYProgress: exitProgress } = useScroll({
    target: section,
    offset: ["end end", "end start"],
  });
  const curveHeight = useTransform(exitProgress, [0, 0.9], [56, 0]);

  const instagram = instagramHref();
  const hasWhatsapp = Boolean(site.whatsapp);

  return (
    <section id="visitanos" ref={section} className={styles.section}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>
            <span>Visítanos</span>
            <span lang="ja">アクセス</span>
          </p>
          <motion.h2
            className={styles.title}
            initial={{ scale: 0.7, opacity: 0, rotate: -4 }}
            whileInView={{ scale: 1, opacity: 1, rotate: -2 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ type: "spring", stiffness: 220, damping: 13 }}
          >
            <StickerText tone="blue">¡Estamos</StickerText> <StickerText tone="blue">atendiendo!</StickerText>
          </motion.h2>
          <OpenStatus className={styles.status} />
        </header>

        <div className={styles.grid}>
          <div className={styles.info}>
            <ElasticLine className={styles.line} />

            <div className={styles.row}>
              <p className={styles.label}>
                Horario
                <span lang="ja">営業時間</span>
              </p>
              <div className={styles.value}>
                <p className={styles.big}>{site.hours.label}</p>
                <p className={styles.big}>
                  {site.hours.open} a {site.hours.close}
                </p>
              </div>
            </div>

            <ElasticLine className={styles.line} />

            <div className={styles.row}>
              <p className={styles.label}>
                Dirección
                <span lang="ja">住所</span>
              </p>
              <div className={styles.value}>
                <p className={styles.big}>{site.address.line1}</p>
                <p className={styles.detail}>{site.address.line2}</p>
              </div>
            </div>

            <ElasticLine className={styles.line} />

            <div className={styles.row}>
              <p className={styles.label}>
                Pedidos
                <span lang="ja">ご注文</span>
              </p>
              <div className={styles.value}>
                {hasWhatsapp || instagram ? (
                  <ul className={styles.channels}>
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
                          Instagram · @{site.instagram}
                        </a>
                      </li>
                    )}
                  </ul>
                ) : (
                  <p className={styles.big}>Te esperamos en el local</p>
                )}
                <p className={styles.detail}>Pregunta por lo recién salido del horno.</p>
              </div>
            </div>

            <ElasticLine className={styles.line} />

            <div className={styles.actions}>
              <RoundedButton href={mapsHref()} size="lg">
                Cómo llegar
                <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
                  <path
                    d="M4 12 12 4M5.5 4H12v6.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </RoundedButton>
              {hasWhatsapp && (
                <RoundedButton href={orderHref()} size="lg" variant="outline">
                  Hacer un pedido
                </RoundedButton>
              )}
            </div>
          </div>

          <div className={styles.media}>
            <div ref={photo} className={styles.photo}>
              <motion.div className={styles.photoInner} style={{ y: photoY }}>
                <Image
                  src={sign}
                  alt="Cartel de Nankuru Naisa en la vereda: Bienvenidos, atención de 10 a 17 h. Meron pan, karintou y sata andagi."
                  fill
                  sizes="(max-width: 1023px) 92vw, 44vw"
                  placeholder="blur"
                  quality={90}
                  style={{ objectPosition: "52% 50%" }}
                />
              </motion.div>
            </div>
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
