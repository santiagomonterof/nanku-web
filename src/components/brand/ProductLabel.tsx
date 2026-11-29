import StickerText from "@/components/common/StickerText";
import { cx } from "@/lib/cx";
import Bunny from "./Bunny";
import Wordmark from "./Wordmark";
import { kana } from "./paths";
import styles from "./ProductLabel.module.scss";

type ProductLabelProps = {
  /** Nombre del producto, como "Meron Pan". */
  name: string;
  /** Nombre en japonés, como "メロンパン". */
  ja: string;
  className?: string;
};

/**
 * Etiqueta ovalada de los empaques (nombre en japonés, nombre en sticker y logo).
 * Va dibujada en vector para pegarla sobre fotos: se ve nítida a cualquier tamaño.
 * Mide en proporción al ancho de su contenedor, que necesita `container-type: inline-size`.
 */
export default function ProductLabel({ name, ja, className }: ProductLabelProps) {
  return (
    <div className={cx(styles.label, className)} aria-hidden="true">
      <span className={styles.ja} lang="ja">
        {ja}
      </span>
      <StickerText tone="blue" className={styles.name}>
        {name}
      </StickerText>
      <span className={styles.brand}>
        <span className={styles.bunny}>
          <Bunny />
        </span>
        <span className={styles.lockup}>
          <Wordmark className={styles.wordmark} />
          <svg className={styles.kana} viewBox={`0 0 ${kana.width} ${kana.height}`} fill="currentColor" focusable="false">
            <path d={kana.d} />
          </svg>
        </span>
      </span>
    </div>
  );
}
