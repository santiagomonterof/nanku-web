"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import Heart from "@/components/brand/Heart";
import ProductLabel from "@/components/brand/ProductLabel";
import RevealWords from "@/components/common/RevealWords";
import RoundedButton from "@/components/common/RoundedButton";
import StickerText from "@/components/common/StickerText";
import { products, type Product } from "@/data/products";
import { orderHref } from "@/data/site";
import { cx } from "@/lib/cx";
import styles from "./Products.module.scss";

type CardProps = {
  i: number;
  total: number;
  product: Product;
  /** Progreso de scroll de toda la pila. */
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
};

function Card({ i, total, product, progress, range, targetScale }: CardProps) {
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", "start start"],
  });

  // La foto llega ampliada y se asienta; la tarjeta se encoge cuando la tapa la siguiente.
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.7, 1]);
  const scale = useTransform(progress, range, [1, targetScale]);

  return (
    <div ref={container} className={styles.cardContainer}>
      <motion.article
        className={cx(styles.card, styles[product.theme])}
        style={{ scale, top: `calc(-3vh + ${i * 26}px)` }}
      >
        <div className={styles.text}>
          <div className={styles.meta}>
            <span className={styles.index}>
              0{i + 1} <span>/ 0{total}</span>
            </span>
            <span className={styles.ja} lang="ja">
              {product.ja}
            </span>
          </div>

          <h3 className={styles.name}>
            <StickerText tone={product.theme === "brown" ? "blue" : "cream"} className={styles.nameSticker}>
              {product.name}
            </StickerText>
          </h3>

          <p className={styles.description}>{product.description}</p>

          <ul className={styles.notes}>
            {product.notes.map((note) => (
              <li key={note}>
                <Heart className={styles.noteHeart} />
                {note}
              </li>
            ))}
          </ul>

          <div className={styles.cta}>
            <RoundedButton
              href={orderHref(product.name)}
              variant={product.theme === "brown" ? "cream" : "solid"}
              ariaLabel={`Quiero probar ${product.name}`}
            >
              Quiero probarlo
              <svg viewBox="0 0 20 14" width="18" height="13" aria-hidden="true">
                <path
                  d="M1 7h17m-6-6 6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </RoundedButton>
          </div>
        </div>

        <div className={styles.imageContainer}>
          <motion.div className={styles.inner} style={{ scale: imageScale }}>
            <Image
              src={product.image}
              alt={product.imageAlt}
              fill
              sizes="(max-width: 767px) 92vw, 46vw"
              placeholder="blur"
              quality={90}
              style={{ objectPosition: product.imagePosition }}
            />
          </motion.div>
          {product.label && <ProductLabel name={product.name} ja={product.ja} className={styles.label} />}
        </div>
      </motion.article>
    </div>
  );
}

/**
 * Tarjetas apiladas (cards parallax): cada producto se queda pegado
 * y el siguiente sube y lo cubre, mientras los de atrás se encogen.
 */
export default function Products() {
  const stack = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stack,
    offset: ["start start", "end end"],
  });

  return (
    <section id="productos" className={styles.products}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>
          <span>Productos</span>
          <span lang="ja">メニュー</span>
        </p>
        <RevealWords as="h2" text="Tres clásicos hechos a mano" className={styles.title} />
        <p className={styles.lead}>
          Postres tradicionales japoneses, preparados en tandas pequeñas para que lleguen a tus manos recién hechos.
        </p>
      </header>

      <div ref={stack} className={styles.stack}>
        {products.map((product, i) => (
          <Card
            key={product.id}
            i={i}
            total={products.length}
            product={product}
            progress={scrollYProgress}
            range={[i / products.length, 1]}
            targetScale={1 - (products.length - i) * 0.05}
          />
        ))}
      </div>
    </section>
  );
}
