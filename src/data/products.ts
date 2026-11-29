import type { StaticImageData } from "next/image";
// Foto de Pexels (H&CO, licencia libre de Pexels: uso comercial sin atribución).
import meronpanBakery from "@/assets/images/meronpan-bakery.jpg";
import sataAndagiPack from "@/assets/images/sata-andagi-pack.jpg";
import karintouPack from "@/assets/images/karintou-pack.jpg";

export type ProductTheme = "blue" | "butter" | "brown";

export type Product = {
  id: string;
  name: string;
  ja: string;
  /** Lectura del nombre en japonés */
  reading: string;
  description: string;
  notes: string[];
  image: StaticImageData;
  imageAlt: string;
  /** Punto focal de la foto dentro de la tarjeta */
  imagePosition: string;
  /** Pega la etiqueta de la marca sobre la foto (para fotos sin empaque). */
  label?: boolean;
  theme: ProductTheme;
};

export const products: Product[] = [
  {
    id: "meron-pan",
    name: "Meron Pan",
    ja: "メロンパン",
    reading: "meron pan",
    description:
      "Un pan dulce característico de la confitería japonesa, también conocido como melonpan. Miga suave por dentro y una capa de galleta crujiente por fuera.",
    notes: ["Corteza de galleta", "Miga esponjosa", "Recién horneado"],
    image: meronpanBakery,
    imageAlt: "Meron pan recién horneados, con su costra de azúcar, sobre una bandeja de madera",
    imagePosition: "60% 60%",
    label: true,
    theme: "blue",
  },
  {
    id: "sata-andagi",
    name: "Sata Andagi",
    ja: "サーターアンダギー",
    reading: "sātā andāgī",
    description:
      "Bollos de masa dulce fritos, parecidos a los buñuelos y a las donas, originarios de Okinawa. Dorados por fuera, tiernos por dentro.",
    notes: ["Receta de Okinawa", "Dorados y crocantes", "Para compartir"],
    image: sataAndagiPack,
    imageAlt: "Bolsa de sata andagi de Nankuru Naisa con etiqueta",
    imagePosition: "50% 62%",
    theme: "butter",
  },
  {
    id: "karintou",
    name: "Karintou",
    ja: "かりんとう",
    reading: "karintō",
    description:
      "Bastoncitos crujientes de masa frita con una capa de azúcar. Un bocadito tradicional japonés que es imposible comer de a uno.",
    notes: ["Crujiente", "Dulce justo", "Ideal con té o café"],
    image: karintouPack,
    imageAlt: "Bolsa de karintou de Nankuru Naisa con etiqueta",
    imagePosition: "50% 55%",
    theme: "brown",
  },
];
