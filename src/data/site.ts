/**
 * Datos del negocio. Todo lo que cambia con el tiempo vive acá,
 * así no hay que tocar los componentes para actualizar la página.
 */
export const site = {
  name: "Nankuru Naisa",
  nameJa: "なんくる-ないさ-",
  tagline: "Postres tradicionales japoneses",
  /** El mismo lema en japonés (nihon no dentō-gashi). */
  taglineJa: "伝統的な日本のお菓子",
  description:
    "Meron pan, sata andagi y karintou hechos a mano y a pedido. Postres tradicionales japoneses horneados con calma y con cariño. Pide por WhatsApp.",
  year: 2026,

  /** Horario para recibir pedidos (el del manual de identidad). */
  hours: {
    label: "Lunes a viernes",
    /** 0 = domingo … 6 = sábado */
    days: [1, 2, 3, 4, 5],
    open: "10:00",
    close: "17:00",
    /** Zona horaria del negocio, para el indicador "Recibimos pedidos ahora". */
    timeZone: "America/La_Paz",
  },

  /**
   * No hay local: todo se hace a pedido. En vez de una dirección se muestra
   * solo la ciudad, y el lugar y la hora de entrega se coordinan por WhatsApp.
   */
  area: "Santa Cruz de la Sierra",

  /** WhatsApp corporativo para pedidos: código de país (591, Bolivia) + número, solo dígitos. */
  whatsapp: "59178982892",

  /** Usuario de Instagram sin @. Vacío = no se muestra. */
  instagram: "",

  whatsappMessage: "¡Hola! Quiero hacer un pedido en Nankuru Naisa 🐰",
} as const;

export const navItems = [
  { label: "Concepto", ja: "コンセプト", href: "#concepto" },
  { label: "Productos", ja: "メニュー", href: "#productos" },
  { label: "Fidelidad", ja: "ポイントカード", href: "#fidelidad" },
  { label: "Pedidos", ja: "ご注文", href: "#pedidos" },
] as const;

/** Enlace de pedido: abre WhatsApp con un mensaje listo (si no hay número, va a la sección Pedidos). */
export function orderHref(product?: string) {
  if (!site.whatsapp) return "#pedidos";
  const text = product
    ? `¡Hola! Quiero pedir ${product} en Nankuru Naisa 🐰`
    : site.whatsappMessage;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function instagramHref() {
  return site.instagram ? `https://www.instagram.com/${site.instagram}/` : null;
}
