"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image, { type StaticImageData } from "next/image";
import { AnimatePresence, motion, useInView, type Transition, type Variants } from "motion/react";
import RevealWords from "@/components/common/RevealWords";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { cx } from "@/lib/cx";
import sataAndagi from "@/assets/images/sata-andagi.jpg";
import meronpanRack from "@/assets/images/meronpan-rack.jpg";
import bags from "@/assets/images/bags.jpg";
import styles from "./ValuesDeck.module.scss";

type Value = {
  id: string;
  title: string;
  ja: string;
  reading: string;
  text: string;
  image: StaticImageData;
  imageAlt: string;
  imagePosition?: string;
  tone: "blue" | "butter" | "blush";
};

const values: Value[] = [
  {
    id: "felicidad",
    title: "Felicidad",
    ja: "しあわせ",
    reading: "shiawase",
    text: "Un bocado dulce, recién hecho, capaz de cambiarte el día.",
    image: sataAndagi,
    imageAlt: "Sata andagi dorados y recién fritos",
    tone: "blue",
  },
  {
    id: "tradicion",
    title: "Tradición",
    ja: "でんとう",
    reading: "dentō",
    text: "Recetas de Japón y de Okinawa, preparadas a mano como se debe.",
    image: meronpanRack,
    imageAlt: "Meron pan enfriándose sobre una rejilla",
    tone: "butter",
  },
  {
    id: "conexion",
    title: "Conexión",
    ja: "つながり",
    reading: "tsunagari",
    text: "Dulces pensados para compartir con quien más quieres.",
    image: bags,
    imageAlt: "Bolsas de Nankuru Naisa listas para llevar",
    imagePosition: "62% 50%",
    tone: "blush",
  },
];

// Posición de cada carta en el abanico (como una mano de naipes).
type Fan = { x: string[]; y: number[]; rotate: number[] };
const FAN_WIDE: Fan = { x: ["-104%", "0%", "104%"], y: [30, 0, 30], rotate: [-7, 0, 7] };
const FAN_NARROW: Fan = { x: ["-52%", "0%", "52%"], y: [22, 0, 22], rotate: [-11, 0, 11] };

const cardVariants: Variants = {
  stack: ({ i }: { i: number }) => ({ x: "0%", y: 80, rotate: (i - 1) * 3, scale: 0.9, opacity: 0 }),
  fan: ({ i, fan }: { i: number; fan: Fan }) => ({
    x: fan.x[i],
    y: fan.y[i],
    rotate: fan.rotate[i],
    scale: 1,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 130,
      damping: 15,
      delay: 0.15 + i * 0.08,
      opacity: { duration: 0.25, delay: 0.1 },
    },
  }),
  hover: ({ i, fan }: { i: number; fan: Fan }) => ({
    y: fan.y[i] - 24,
    scale: 1.04,
    transition: { type: "spring", stiffness: 320, damping: 18 },
  }),
};

const NARROW_QUERY = "(max-width: 899px)";
const subscribeNarrow = (onChange: () => void) => {
  const mq = window.matchMedia(NARROW_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** Ancho de la carta abierta: lo más grande posible sin que su alto (×1.25) pase el 88 % de la ventana. */
const expandedWidth = () => Math.min(560, window.innerWidth * 0.86, window.innerHeight * 0.7);

type Origin = { x: number; y: number; scale: number; rotate: number };

function CardFront({ value, index }: { value: Value; index: number }) {
  return (
    <span className={styles.inner}>
      <span className={styles.top}>
        <span className={styles.ja} lang="ja">
          {value.ja}
        </span>
        <span className={styles.index}>0{index + 1}</span>
      </span>
      <span className={styles.watermark} lang="ja" aria-hidden="true">
        {value.ja.charAt(0)}
      </span>
      <span className={styles.bottom}>
        <span className={styles.title}>{value.title}</span>
        <span className={styles.more}>
          Ver más
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M6 1v10M1 6h10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </span>
      </span>
    </span>
  );
}

const travel: Transition = { type: "spring", stiffness: 170, damping: 22, mass: 0.9 };
const flip: Transition = { duration: 0.75, ease: [0.65, 0, 0.35, 1] };

type ExpandedProps = {
  value: Value;
  index: number;
  origin: Origin;
  width: number;
  onClose: () => void;
};

/** Carta abierta: viaja desde el abanico al centro, crece y se da vuelta. */
function ExpandedCard({ value, index, origin, width, onClose }: ExpandedProps) {
  const closeButton = useRef<HTMLButtonElement>(null);
  const { lock, unlock } = useScrollApi();

  useEffect(() => {
    lock();
    closeButton.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [lock, unlock, onClose]);

  const titleId = `valor-${value.id}`;

  return (
    <motion.div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      // Se queda montado hasta que la carta termina de volver a su lugar.
      exit={{ opacity: 1, transition: { duration: 0.75 } }}
      data-lenis-prevent
    >
      <motion.div
        className={styles.backdrop}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.2 } }}
        transition={{ duration: 0.35 }}
        onClick={onClose}
      />

      <motion.div
        className={styles.flyer}
        style={{ width }}
        initial={origin}
        animate={{ x: 0, y: 0, scale: 1, rotate: 0 }}
        exit={{ ...origin, transition: { ...travel, delay: 0.1 } }}
        transition={travel}
        onClick={onClose}
      >
        <motion.div
          className={styles.flipper}
          initial={{ rotateY: 0 }}
          animate={{ rotateY: 180 }}
          exit={{ rotateY: 0, transition: flip }}
          transition={{ ...flip, delay: 0.05 }}
        >
          <div className={cx(styles.face, styles.faceFront, styles[value.tone])} aria-hidden="true">
            <CardFront value={value} index={index} />
          </div>

          <div className={cx(styles.face, styles.faceBack, styles[value.tone])}>
            <div className={cx(styles.inner, styles.backInner)}>
              <div className={styles.photo}>
                <Image
                  src={value.image}
                  alt={value.imageAlt}
                  fill
                  sizes="560px"
                  placeholder="blur"
                  quality={90}
                  style={{ objectPosition: value.imagePosition }}
                />
                <span className={styles.photoJa} lang="ja">
                  {value.ja}
                </span>
              </div>
              <p className={styles.reading}>
                0{index + 1} · <span lang="ja-Latn">{value.reading}</span>
              </p>
              <h3 id={titleId} className={styles.backTitle}>
                {value.title}
              </h3>
              <p className={styles.text}>{value.text}</p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.button
        ref={closeButton}
        type="button"
        className={styles.close}
        onClick={onClose}
        aria-label="Cerrar"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1, transition: { delay: 0.35 } }}
        exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.15 } }}
      >
        <svg viewBox="0 0 14 14" aria-hidden="true">
          <path d="M2 2l10 10M12 2 2 12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </motion.button>
    </motion.div>
  );
}

/**
 * Valores de la marca como un abanico de cartas (referencia: Thunderbuns, Awwwards 2026).
 * Al tocar una, viaja al centro, crece y se da vuelta para mostrar la foto y el texto.
 */
export default function ValuesDeck() {
  const deck = useRef<HTMLDivElement>(null);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const inView = useInView(deck, { once: true, margin: "0px 0px -20% 0px" });
  const narrow = useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia(NARROW_QUERY).matches,
    () => false,
  );
  const fan = narrow ? FAN_NARROW : FAN_WIDE;

  const [open, setOpen] = useState<{ index: number; origin: Origin; width: number } | null>(null);
  // La carta del abanico queda oculta mientras su copia está abierta (o volviendo).
  const [hidden, setHidden] = useState<number | null>(null);

  const openCard = (index: number) => {
    const el = buttons.current[index];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = expandedWidth();
    setOpen({
      index,
      width,
      origin: {
        x: rect.left + rect.width / 2 - window.innerWidth / 2,
        y: rect.top + rect.height / 2 - window.innerHeight / 2,
        // offsetWidth no incluye la rotación ni el hover: es el ancho real de la carta.
        scale: el.offsetWidth / width,
        rotate: fan.rotate[index],
      },
    });
    setHidden(index);
  };

  const closeCard = useCallback(() => setOpen(null), []);

  // Al cerrar, el foco vuelve a la carta del abanico (cuando ya dejó de estar oculta).
  const returnFocus = useRef<number | null>(null);
  const onExitComplete = () => {
    returnFocus.current = hidden;
    setHidden(null);
  };
  useEffect(() => {
    if (hidden !== null || returnFocus.current === null) return;
    buttons.current[returnFocus.current]?.focus({ preventScroll: true });
    returnFocus.current = null;
  }, [hidden]);

  return (
    <div className={styles.section}>
      <RevealWords as="h2" text="Lo que ponemos en cada horneada" className={styles.heading} />

      <div ref={deck} className={styles.deck}>
        {values.map((value, i) => (
          <motion.button
            key={value.id}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            className={cx(styles.card, styles[value.tone])}
            style={{ zIndex: [1, 3, 2][i], visibility: hidden === i ? "hidden" : undefined }}
            custom={{ i, fan }}
            variants={cardVariants}
            initial="stack"
            animate={inView ? "fan" : "stack"}
            whileHover="hover"
            whileTap={{ scale: 0.97 }}
            onClick={() => openCard(i)}
            aria-haspopup="dialog"
            aria-label={`${value.title}: ver más`}
          >
            <CardFront value={value} index={i} />
          </motion.button>
        ))}
      </div>

      {/* Se monta en <body>: así queda por encima de todas las secciones y del menú. */}
      {hidden !== null &&
        createPortal(
          <AnimatePresence onExitComplete={onExitComplete}>
            {open && (
              <ExpandedCard
                key={values[open.index].id}
                value={values[open.index]}
                index={open.index}
                origin={open.origin}
                width={open.width}
                onClose={closeCard}
              />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
