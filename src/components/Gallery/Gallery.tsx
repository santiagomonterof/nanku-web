"use client";

import { useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import Bunny from "@/components/brand/Bunny";
import RevealWords from "@/components/common/RevealWords";
import meronpan from "@/assets/images/meronpan.jpg";
import storyRebrand from "@/assets/images/story-rebrand.jpg";
import storyMeronpan from "@/assets/images/story-meronpan.jpg";
import postSataAndagi from "@/assets/images/post-sata-andagi.jpg";
import postKarintou from "@/assets/images/post-karintou.jpg";
import karintouPack from "@/assets/images/karintou-pack.jpg";
import meronpanPack from "@/assets/images/meronpan-pack.jpg";
import bags from "@/assets/images/bags.jpg";
import cards from "@/assets/images/cards.png";
import loyaltyHand from "@/assets/images/loyalty-hand.jpg";
import { cx } from "@/lib/cx";
import styles from "./Gallery.module.scss";

type PhotoTile = {
  kind?: "photo";
  src: StaticImageData;
  alt: string;
  position?: string;
  /** Para recortes con transparencia: se muestran enteros sobre un color de marca. */
  contain?: "butter" | "blue";
};

/** Tarjeta de color de la marca (sin foto): da aire entre las fotos y evita repetirlas. */
type BrandTile = {
  kind: "brand";
  tone: "blue" | "blush";
  ja: string;
  caption: string;
};

type Tile = PhotoTile | BrandTile;

const columns: Tile[][] = [
  [
    { src: meronpan, alt: "Meron pan con su cuadrícula dorada", position: "50% 55%" },
    { src: karintouPack, alt: "Bolsa de karintou con la etiqueta de la marca" },
    { src: postSataAndagi, alt: "Publicación sobre el sata andagi" },
  ],
  [
    { kind: "brand", tone: "blue", ja: "なんくる-ないさ-", caption: "Todo va a salir bien" },
    { src: storyMeronpan, alt: "Historia: hoy tenemos meron pan" },
    { src: cards, alt: "Tarjeta de presentación y tarjeta de fidelización", contain: "butter" },
  ],
  [
    { src: bags, alt: "Bolsas de papel con el conejo de la marca", position: "62% 50%" },
    { src: postKarintou, alt: "Publicación sobre el karintou" },
    { src: storyRebrand, alt: "Historia: cambiamos de imagen, pero no de sabor" },
  ],
  [
    { src: loyaltyHand, alt: "Una mano sostiene la tarjeta de fidelización" },
    { kind: "brand", tone: "blush", ja: "いただきます", caption: "¡Buen provecho!" },
    { src: meronpanPack, alt: "Meron pan en su empaque", position: "50% 50%" },
  ],
];

function Column({ tiles, y }: { tiles: Tile[]; y: MotionValue<string> }) {
  return (
    <motion.div className={styles.column} style={{ y }}>
      {tiles.map((tile, i) =>
        tile.kind === "brand" ? (
          <div key={i} className={cx(styles.imageContainer, styles.brandTile, styles[tile.tone])}>
            <span className={styles.brandBunny} aria-hidden="true">
              <Bunny sticker blink />
            </span>
            <span className={styles.brandJa} lang="ja">
              {tile.ja}
            </span>
            <span className={styles.brandCaption}>{tile.caption}</span>
          </div>
        ) : (
          <div key={i} className={cx(styles.imageContainer, tile.contain && styles[tile.contain])}>
            <Image
              src={tile.src}
              alt={tile.alt}
              fill
              sizes="(max-width: 767px) 50vw, (max-width: 1023px) 34vw, 25vw"
              placeholder={tile.contain ? "empty" : "blur"}
              style={{ objectFit: tile.contain ? "contain" : "cover", objectPosition: tile.position }}
            />
          </div>
        ),
      )}
    </motion.div>
  );
}

/**
 * Galería con parallax suave: cuatro columnas que se desplazan
 * a distinta velocidad mientras la página avanza.
 */
export default function Gallery() {
  const gallery = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: gallery,
    offset: ["start end", "end start"],
  });

  // Recorrido de cada columna, en % de su propio alto (= alto de la galería).
  const y1 = useTransform(scrollYProgress, [0, 1], ["0%", "114%"]);
  const y2 = useTransform(scrollYProgress, [0, 1], ["0%", "189%"]);
  const y3 = useTransform(scrollYProgress, [0, 1], ["0%", "71%"]);
  const y4 = useTransform(scrollYProgress, [0, 1], ["0%", "171%"]);
  const ys = [y1, y2, y3, y4];

  return (
    <section className={styles.section} aria-label="Galería">
      <header className={styles.header}>
        <p className={styles.eyebrow}>
          <span>Galería</span>
          <span lang="ja">ギャラリー</span>
        </p>
        <RevealWords as="h2" text="El mundo Nankuru" className={styles.title} />
        <p className={styles.lead}>
          Bolsitas, etiquetas, delantales y carteles: todo lleva la misma sonrisa.
        </p>
      </header>

      <div ref={gallery} className={styles.gallery}>
        {columns.map((tiles, i) => (
          <Column key={i} tiles={tiles} y={ys[i]} />
        ))}
      </div>
    </section>
  );
}
