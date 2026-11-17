/**
 * Datos del negocio. Todo lo que cambia con el tiempo vive acá,
 * así no hay que tocar los componentes para actualizar la página.
 */
export const site = {
  name: "Nankuru Naisa",
  nameJa: "なんくる-ないさ-",
  tagline: "Postres tradicionales japoneses",
  description:
    "Meron pan, sata andagi y karintou hechos a mano. Postres tradicionales japoneses horneados con calma y con cariño.",
  year: 2026,

  /** Horario tal como aparece en el manual de identidad. */
  hours: {
    label: "Lunes a viernes",
    /** 0 = domingo … 6 = sábado */
    days: [1, 2, 3, 4, 5],
    open: "10:00",
    close: "17:00",
    /** Zona horaria del local, para el indicador "Abierto ahora". */
    timeZone: "America/La_Paz",
  },

  address: {
    line1: "Av. Prolongación Beni, entre 5to y 6to anillo",
    line2: "Al lado del Condominio La Hacienda II, frente al Shopping Fidalga",
  },

  /**
   * COMPLETAR antes de publicar.
   * Mientras estén vacíos, los botones de pedido llevan a la sección "Visítanos"
   * y los enlaces a redes no se muestran.
   *
   * whatsapp:  número con código de país, solo dígitos. Ej: "59170000000"
   * instagram: usuario sin @. Ej: "nankuru.naisa"
   * mapsUrl:   enlace de "Compartir" de Google Maps del local.
   *
   * En el manual (tarjeta sobre la bolsa) se alcanza a leer algo como
   * WhatsApp "+591 78982892" e Instagram "nankuru.naisa1205", pero la imagen
   * es muy pequeña y puede haber dígitos mal leídos: confirmar antes de usarlos.
   */
  whatsapp: "",
  instagram: "",
  mapsUrl: "",

  whatsappMessage: "¡Hola! Quiero hacer un pedido en Nankuru Naisa 🐰",
} as const;

export const navItems = [
  { label: "Concepto", ja: "コンセプト", href: "#concepto" },
  { label: "Productos", ja: "メニュー", href: "#productos" },
  { label: "Fidelidad", ja: "ポイントカード", href: "#fidelidad" },
  { label: "Visítanos", ja: "アクセス", href: "#visitanos" },
] as const;

/** Enlace de pedido: WhatsApp si está configurado; si no, la sección de contacto. */
export function orderHref(product?: string) {
  if (!site.whatsapp) return "#visitanos";
  const text = product
    ? `¡Hola! Quiero pedir ${product} en Nankuru Naisa 🐰`
    : site.whatsappMessage;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function instagramHref() {
  return site.instagram ? `https://www.instagram.com/${site.instagram}/` : null;
}

export function mapsHref() {
  if (site.mapsUrl) return site.mapsUrl;
  const query = `${site.address.line1}, ${site.address.line2}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
