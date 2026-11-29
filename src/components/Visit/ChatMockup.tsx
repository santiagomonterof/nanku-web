"use client";

import { useRef } from "react";
import { motion, useInView, type Variants } from "motion/react";
import Bunny from "@/components/brand/Bunny";
import { cx } from "@/lib/cx";
import styles from "./ChatMockup.module.scss";

/** Conversación de ejemplo: muestra, sin palabras, cómo se pide. */
const messages = [
  { from: "me", text: "¡Hola! Quiero 6 meron pan 🐰" },
  { from: "shop", text: "¡Claro! ¿Para qué día los quieres?" },
  { from: "me", text: "Para el viernes, porfa 🙌" },
  { from: "shop", text: "Listo, ese día te los horneamos ♥" },
] as const;

const bubble: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.85 },
  shown: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: 0.3 + i * 0.75, type: "spring", stiffness: 320, damping: 20 },
  }),
};

/** Dibujo de un celular con un chat de pedido, con el estilo de la marca. */
export default function ChatMockup({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });

  return (
    <div
      ref={ref}
      className={cx(styles.phone, className)}
      role="img"
      aria-label="Ejemplo de un pedido por WhatsApp: pides lo que quieres, eliges el día y te lo horneamos."
    >
      <div className={styles.header} aria-hidden="true">
        <span className={styles.avatar}>
          <Bunny />
        </span>
        <span className={styles.who}>
          <span className={styles.name}>Nankuru Naisa</span>
          <span className={styles.online}>en línea</span>
        </span>
      </div>

      <div className={styles.thread} aria-hidden="true">
        {messages.map((message, i) => (
          <motion.p
            key={i}
            className={cx(styles.bubble, message.from === "me" ? styles.me : styles.shop)}
            variants={bubble}
            custom={i}
            initial="hidden"
            animate={inView ? "shown" : "hidden"}
          >
            {message.text}
          </motion.p>
        ))}
      </div>

      <div className={styles.composer} aria-hidden="true">
        <span className={styles.input}>Escribe tu pedido…</span>
        <span className={styles.send}>
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path d="M4 12h14M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  );
}
