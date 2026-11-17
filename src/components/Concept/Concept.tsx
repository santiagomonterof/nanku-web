"use client";

import { motion, type Variants } from "motion/react";
import Bunny from "@/components/brand/Bunny";
import Heart from "@/components/brand/Heart";
import RevealWords from "@/components/common/RevealWords";
import ScrollParagraph, { type ParagraphSegment } from "@/components/common/ScrollParagraph";
import { cx } from "@/lib/cx";
import styles from "./Concept.module.scss";

const paragraph: ParagraphSegment[] = [
  { text: "«Nankuru naisa»", accent: true },
  {
    text: "es una expresión de Okinawa que invita a confiar en el proceso: haz las cosas bien y todo va a resultar bien. Así horneamos cada día, con calma y con cariño, postres japoneses que saben a casa.",
  },
];

const values = [
  {
    title: "Felicidad",
    ja: "しあわせ",
    text: "Un bocado dulce, recién hecho, capaz de cambiarte el día.",
    tone: "blue",
  },
  {
    title: "Tradición",
    ja: "でんとう",
    text: "Recetas de Japón y de Okinawa, preparadas a mano como se debe.",
    tone: "butter",
  },
  {
    title: "Conexión",
    ja: "つながり",
    text: "Dulces pensados para compartir con quien más quieres.",
    tone: "blush",
  },
] as const;

const card: Variants = {
  hidden: { y: 60, opacity: 0, rotate: 0 },
  shown: (i: number) => ({
    y: 0,
    opacity: 1,
    rotate: [-2.5, 1.5, -1.5][i] ?? 0,
    transition: { delay: 0.12 * i, type: "spring", stiffness: 160, damping: 16 },
  }),
};

export default function Concept() {
  return (
    <section id="concepto" className={styles.concept}>
      <div className={styles.inner}>
        <div className={styles.aside}>
          <p className={styles.eyebrow}>
            <span>Concepto</span>
            <span lang="ja">コンセプト</span>
          </p>
          <div className={styles.asideBunny} aria-hidden="true">
            <Bunny blink lookAt />
          </div>
        </div>

        <div className={styles.main}>
          <ScrollParagraph segments={paragraph} className={styles.paragraph} />

          <div className={styles.note}>
            <Heart className={styles.noteHeart} />
            <p>
              Nuestro conejo es el rostro de la marca. En la cultura japonesa y okinawense es símbolo de{" "}
              <strong>resiliencia, inteligencia y buena fortuna</strong>.
            </p>
          </div>
        </div>
      </div>

      <div className={styles.values}>
        <RevealWords as="h2" text="Lo que ponemos en cada horneada" className={styles.valuesTitle} />
        <ul className={styles.cards}>
          {values.map((value, i) => (
            <motion.li
              key={value.title}
              className={cx(styles.card, styles[value.tone])}
              variants={card}
              custom={i}
              initial="hidden"
              whileInView="shown"
              viewport={{ once: true, margin: "0px 0px -12% 0px" }}
              whileHover={{ rotate: 0, y: -8, transition: { type: "spring", stiffness: 300, damping: 14 } }}
            >
              <span className={styles.cardJa} lang="ja">
                {value.ja}
              </span>
              <h3 className={styles.cardTitle}>{value.title}</h3>
              <p className={styles.cardText}>{value.text}</p>
              <span className={styles.cardIndex} aria-hidden="true">
                0{i + 1}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
