import { houseMetrics } from "./house";
import { ROOF_H, type StickerId } from "./stickers";

/*
 * Dónde va cada sticker dentro de la casa (en píxeles del marco).
 * El tejado cubre el borde de arriba, lo que cuelga (noren, farol, letrero)
 * cuelga del tejado y los muebles se apoyan en el piso. El centro queda libre
 * para el logo.
 *
 *  - Horizontal (escritorio): una columna a cada lado del logo, entre el pilar
 *    y el logo. Cada pieza se alinea con el mueble de su columna.
 *  - Vertical (celular, tablet): una franja arriba y otra abajo del logo.
 */

export type Box = { x0: number; y0: number; x1: number; y1: number };

export type Placed = {
  id: StickerId;
  key: string;
  x: number;
  y: number;
  /** Orden de colocación en la animación. */
  order: number;
};

export type Scene = {
  /** Escala de todos los stickers (unidades → píxeles). */
  k: number;
  roof: { x: number; y: number; width: number };
  /** Borde de abajo del tejado: ahí empieza la sombra del alero. */
  eave: number;
  stickers: Placed[];
};

/** Aire entre el logo y los stickers, en píxeles. */
const AIR = 16;
/** Ancho de una columna, en unidades (los muebles miden 200–212 y van centrados en 110). */
const COLUMN = 220;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function layoutScene(w: number, h: number, logo: Box | null): Scene {
  const logoBox = logo ?? { x0: w * 0.3, y0: h * 0.3, x1: w * 0.7, y1: h * 0.7 };
  const side = Math.min(logoBox.x0, w - logoBox.x1) - AIR;
  return side >= 110 ? sides(w, h, side) : bands(w, h, logoBox);
}

function frameFor(w: number, k: number) {
  // El tejado sobresale de la casa como un alero y tapa el borde de arriba.
  const overhang = 18;
  const roof = { x: -overhang, y: -6, width: (w + overhang * 2) / k };
  return { roof, eave: roof.y + ROOF_H * k, hang: roof.y + (ROOF_H - 3) * k };
}

// ── Escritorio: columnas a los costados ───────────────────────────────
function sides(w: number, h: number, side: number): Scene {
  // Columna (216 unidades de contenido + pilar) y alto de la columna izquierda, la más alta.
  const k = clamp(Math.min(side / 234, (h + 6) / 568), 0.42, 1.4);
  const { roof, eave, hang } = frameFor(w, k);
  const { pillar, standLine } = houseMetrics(k);
  const floor = standLine(h);
  const list: Placed[] = [];
  const put = (id: StickerId, x: number, y: number, order: number, key: string = id) =>
    list.push({ id, key, x, y, order });

  // Izquierda: noren colgado y la estantería con panes. Todo centrado en la estantería.
  const L = pillar + 2 * k;
  const at = (units: number) => L + units * k;
  const shelfY = floor - 330 * k;
  put("shelf", at(10), shelfY, 1);
  put("noren", at(15), hang, 2);
  put("jar", at(43), shelfY + 39 * k, 3);
  put("teapot", at(122), shelfY + 53 * k, 3);
  put("melonTray", at(34), shelfY + 154 * k, 3);
  put("bonsai", at(22), shelfY - 70 * k, 4);
  put("andagi", at(112), shelfY - 62 * k, 4, "andagi-top");

  // Entre el noren y lo que está sobre la estantería, si hay lugar: las tablillas del menú.
  const norenBottom = hang + 104 * k;
  const shelfTop = shelfY - 72 * k;
  if (shelfTop - norenBottom >= 110 * k) {
    put("fuda", at(62), (norenBottom + shelfTop - 92 * k) / 2, 5);
  }

  // Derecha: farol, furin y letrero colgados; vitrina en el piso.
  const R = w - pillar - 2 * k - COLUMN * k;
  const rt = (units: number) => R + units * k;
  const caseY = floor - 172 * k;
  put("showcase", rt(4), caseY, 1);
  put("kanban", rt(162), hang, 2);
  put("lantern", rt(22), hang, 2);
  put("furin", rt(99), hang, 3);
  put("tongs", rt(10), caseY - 30 * k, 4);
  put("shokupan", rt(124), caseY - 50 * k, 4);

  // Repisa con maneki-neko y daruma, centrada entre el letrero y lo que está sobre la vitrina.
  const kanbanBottom = hang + 156 * k;
  const caseTop = caseY - 50 * k;
  const gap = caseTop - kanbanBottom;
  if (gap >= 112 * k) {
    const boardY = kanbanBottom + (gap - 100 * k) / 2 + 78 * k;
    put("wallShelf", rt(32), boardY, 3);
    put("maneki", rt(41), boardY - 78 * k, 5);
    put("daruma", rt(126), boardY - 52 * k, 5);
  }

  return { k, roof, eave, stickers: list };
}

// ── Celular y tablet: franjas arriba y abajo del logo ─────────────────
function bands(w: number, h: number, logo: Box): Scene {
  const top = logo.y0 - AIR + 6;
  const bottom = h - logo.y1 - AIR;
  const k = clamp(Math.min((w - 8) / 415, top / 199, bottom / 92), 0.4, 1.3);
  const { roof, eave, hang } = frameFor(w, k);
  const floor = houseMetrics(k).standLine(h);
  const list: Placed[] = [];
  const put = (id: StickerId, x: number, y: number, order: number, key: string = id) =>
    list.push({ id, key, x, y, order });

  // Arriba, colgado del tejado: noren, furin, farol y letrero, con la misma separación.
  const a = (w - 362 * k) / 2;
  put("noren", a, hang, 1);
  put("furin", a + 201 * k, hang, 2);
  put("lantern", a + 246 * k, hang, 2);
  put("kanban", a + 314 * k, hang, 1);

  // Abajo, en el piso: maneki-neko, frasco, bandeja de meron pan y canasta.
  const b = (w - 383 * k) / 2;
  put("maneki", b, floor - 78 * k, 3);
  put("jar", b + 71 * k, floor - 64 * k, 3);
  put("melonTray", b + 126 * k, floor - 54 * k, 3, "melon-floor");
  put("andagi", b + 287 * k, floor - 62 * k, 3, "andagi-floor");

  return { k, roof, eave, stickers: list };
}
