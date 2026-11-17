"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import Bunny from "@/components/brand/Bunny";
import RevealWords from "@/components/common/RevealWords";
import RoundedButton from "@/components/common/RoundedButton";
import { orderHref } from "@/data/site";
import breadTexture from "@/assets/images/bread-photo.jpg";
import styles from "./Itadakimasu.module.scss";

const PHRASE = "いただきます・¡Buen provecho!・";
// Cada copia ocupa un 40 % del trazo; con cuatro copias y un recorrido de 40 %
// el texto siempre cubre toda la curva, sin huecos ni saltos.
const COPIES = [0, 1, 2, 3];
const STEP = 40;

/**
 * Texto sobre un trazo: la frase de las bolsas ("いただきます · ¡Buen provecho!")
 * recorre una curva SVG a medida que se hace scroll.
 */
export default function Itadakimasu() {
  const container = useRef<HTMLElement>(null);
  const paths = useRef<Array<SVGTextPathElement | null>>([]);

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", "end start"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    paths.current.forEach((path, i) => {
      path?.setAttribute("startOffset", `${-STEP + i * STEP + latest * STEP}%`);
    });
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const bunnyRotate = useTransform(scrollYProgress, [0.2, 0.8], [-10, 10]);

  return (
    <section ref={container} className={styles.section} aria-label="Itadakimasu: buen provecho">
      <motion.div className={styles.bg} style={{ y: bgY }} aria-hidden="true">
        <Image src={breadTexture} alt="" fill sizes="100vw" placeholder="blur" />
      </motion.div>

      <div className={styles.curveWrap} aria-hidden="true">
        <svg className={styles.curve} viewBox="0 0 250 90">
          <path id="itadakimasu-curve" fill="none" d="m0,88.5c61.37,0,61.5-68,126.5-68,58,0,51,68,123,68" />
          <text className={styles.curveText}>
            {COPIES.map((i) => (
              <textPath
                key={i}
                ref={(el) => {
                  paths.current[i] = el;
                }}
                href="#itadakimasu-curve"
                startOffset={`${-STEP + i * STEP}%`}
              >
                {PHRASE}
              </textPath>
            ))}
          </text>
        </svg>
      </div>

      <div className={styles.content}>
        <motion.div className={styles.bunny} style={{ rotate: bunnyRotate }} aria-hidden="true">
          <Bunny sticker blink lookAt />
        </motion.div>
        <p className={styles.ja} lang="ja">
          いただきます
        </p>
        <RevealWords
          as="h2"
          text="Cada bolsita sale con un deseo: que la disfrutes"
          className={styles.title}
        />
        <p className={styles.lead}>
          «Itadakimasu» es lo que se dice en Japón antes de comer: una forma de agradecer lo que llega a la mesa.
          Nosotros lo decimos con cada pedido.
        </p>
        <RoundedButton href={orderHref()} size="lg">
          Hacer un pedido
        </RoundedButton>
      </div>
    </section>
  );
}
