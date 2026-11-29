"use client";

import { useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import bags from "@/assets/images/bags.jpg";
import meronpanPack from "@/assets/images/meronpan-pack.jpg";
import postMeronpan from "@/assets/images/post-meronpan.jpg";
import sataAndagi from "@/assets/images/sata-andagi.jpg";
import sataAndagiPack from "@/assets/images/sata-andagi-pack.jpg";
import meronpan from "@/assets/images/meronpan.jpg";
import postKarintou from "@/assets/images/post-karintou.jpg";
import styles from "./ZoomParallax.module.scss";

type Picture = {
  src: StaticImageData;
  alt: string;
  /** Escala final: cuanto más grande, más rápido "se va" la imagen. */
  to: number;
  sizes: string;
  position?: string;
};

// El orden importa: el SCSS coloca cada imagen por su posición en la lista.
// La primera es la central, la que termina ocupando toda la pantalla.
const pictures: Picture[] = [
  {
    src: meronpanPack,
    alt: "Meron pan empacado con la etiqueta de Nankuru Naisa",
    to: 4.4,
    // Se pide la foto al tamaño con el que termina (pantalla completa), no al
    // del inicio. En vertical se recorta y queda unas 4 veces más ancha que la pantalla.
    sizes: "(max-width: 767px) 420vw, 120vw",
  },
  {
    src: bags,
    alt: "Bolsas de papel de Nankuru Naisa con el conejo y la palabra itadakimasu",
    to: 5,
    sizes: "(max-width: 767px) 80vw, 50vw",
  },
  { src: postMeronpan, alt: "Meron pan recién horneado sobre una rejilla", to: 6, sizes: "(max-width: 767px) 60vw, 34vw", position: "50% 40%" },
  { src: sataAndagi, alt: "Sata andagi dorados, recién fritos", to: 5, sizes: "(max-width: 767px) 70vw, 40vw" },
  { src: sataAndagiPack, alt: "Bolsa de sata andagi con etiqueta", to: 6, sizes: "(max-width: 767px) 60vw, 34vw", position: "50% 60%" },
  { src: meronpan, alt: "Meron pan con su cuadrícula dorada", to: 8, sizes: "(max-width: 767px) 80vw, 46vw" },
  { src: postKarintou, alt: "Karintou, bastoncitos crujientes con azúcar", to: 9, sizes: "(max-width: 767px) 50vw, 26vw", position: "50% 40%" },
];

function ZoomPicture({ picture, progress, index }: { picture: Picture; progress: MotionValue<number>; index: number }) {
  const scale = useTransform(progress, [0, 1], [1, picture.to]);
  return (
    <motion.div className={styles.el} style={{ scale }}>
      <div className={styles.imageContainer}>
        <Image
          src={picture.src}
          alt={picture.alt}
          fill
          sizes={picture.sizes}
          placeholder="blur"
          quality={index === 0 ? 90 : 75}
          style={{ objectPosition: picture.position }}
        />
      </div>
    </motion.div>
  );
}

/**
 * Zoom parallax: siete imágenes pegadas a la pantalla que crecen a distinta
 * velocidad mientras se hace scroll, hasta que la central lo llena todo.
 */
export default function ZoomParallax() {
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });
  const labelOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  const labelY = useTransform(scrollYProgress, [0, 0.12], ["0vh", "-6vh"]);

  return (
    <section ref={container} className={styles.container} aria-label="Galería: del horno a tus manos">
      <div className={styles.sticky}>
        {pictures.map((picture, i) => (
          <ZoomPicture key={i} picture={picture} progress={scrollYProgress} index={i} />
        ))}
        <motion.p className={styles.label} style={{ opacity: labelOpacity, y: labelY }}>
          <span lang="ja">できたて</span>
          Del horno a tus manos
        </motion.p>
      </div>
    </section>
  );
}
