import type { ElementType } from "react";
import { cx } from "@/lib/cx";
import styles from "./StickerText.module.scss";

type StickerTextProps = {
  children: string;
  as?: ElementType;
  className?: string;
  /** Color del relleno. El contorno siempre es café (o crema con `invert`). */
  tone?: "blue" | "butter" | "cream" | "blush";
  /** Contorno crema, para fondos café. */
  invert?: boolean;
};

/**
 * Titular "sticker" del manual: relleno claro con contorno grueso,
 * como en "MERON PAN" o "¡ESTAMOS ATENDIENDO!".
 * El contorno se dibuja en una capa detrás para que nunca se coma el relleno.
 */
export default function StickerText({
  children,
  as: Tag = "span",
  className,
  tone = "blue",
  invert = false,
}: StickerTextProps) {
  return (
    <Tag className={cx(styles.sticker, styles[tone], invert && styles.invert, className)} data-text={children}>
      {children}
    </Tag>
  );
}
