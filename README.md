# Nankuru Naisa — sitio web

Página de presentación de **Nankuru Naisa** (なんくる-ないさ-), postres tradicionales japoneses.
Está construida a partir del manual de identidad visual 2026: logotipo, paleta, tipografías y piezas de aplicación.

## Cómo verla

```bash
npm install
npm run dev
```

Luego abre <http://localhost:3000>.

Otros comandos: `npm run build` (versión de producción), `npm run start` (servirla) y `npm run lint`.

## Antes de publicar

Los datos del negocio están en [`src/data/site.ts`](src/data/site.ts):

| Campo | Qué es |
| --- | --- |
| `whatsapp` | Número para pedidos, con código de país y solo dígitos (`59178982892`). Todos los botones de pedido abren WhatsApp con un mensaje listo; el número no se muestra en la página |
| `area` | Ciudad de entrega. No se muestra ninguna dirección porque no hay local: todo es a pedido |
| `instagram` | Usuario sin `@`. Si está vacío, no aparece |

Al publicar, define también la variable `NEXT_PUBLIC_SITE_URL` con el dominio final.

Las fotos salen del manual de identidad y viven en [`src/assets/images`](src/assets/images).
Para cambiarlas basta reemplazar el archivo conservando el nombre.

## Dónde está cada cosa

| Qué | Dónde |
| --- | --- |
| Horario, WhatsApp, ciudad de entrega | `src/data/site.ts` |
| Productos (nombre, texto, foto) | `src/data/products.ts` |
| Colores y tipografías de marca | `src/app/globals.scss` y `src/app/layout.tsx` |
| Conejo y logotipo (vectores del manual) | `src/components/brand/` |
| Secciones de la página | `src/components/*` (una carpeta por sección) |

## Identidad aplicada

- **Colores:** café `#4f3127`, crema `#f3efe1`, celeste `#d8eaf9`, amarillo `#fae6b6` (más el rosa de los cachetes del conejo, `#f2b7a9`).
- **Tipografías:** Cherry Bomb One para títulos. Para texto, el manual indica Segoe UI Variable y, para japonés,
  Kozuka Gothic Pr6N; como no son fuentes web libres, se usan Noto Sans y Noto Sans JP, sus equivalentes más cercanos,
  para que todos los visitantes vean lo mismo.
- **Logotipo y conejo:** se dibujan con las curvas originales del PDF, no con una imagen, por eso se pueden animar.

## Animaciones

Librerías: [Motion](https://motion.dev), [GSAP](https://gsap.com) (con ScrollTrigger) y [Lenis](https://lenis.darkroom.engineering) para el scroll suave.
Los stickers del inicio son SVG propios en `src/components/Hero/bakery/`: los dibujos y sus colores en `stickers.tsx`
y `stickers.module.scss` (los comestibles llevan `edible: true`), la casa de madera en `house.tsx`, el noren de la
entrada y sus tiempos en `curtain.tsx`, y dónde va cada sticker en `layout.ts` (columnas a los costados del logo en
escritorio, franjas arriba y abajo en celular).
Los efectos siguen las técnicas de los tutoriales de [Olivier Larose](https://blog.olivierlarose.com/tutorials):

| Sección | Efecto |
| --- | --- |
| Carga | Palabras que cambian y cortina con borde curvo |
| Encabezado | Botón de menú magnético y menú lateral con curva |
| Inicio | Panadería japonesa de stickers: una casa de madera (tablas, pilares y piso) con tejado de tejas, noren, farol, letrero, estante y vitrina con los panes. Al salir el preloader se ve la fachada con un noren índigo cerrado (el conejo de la marca como emblema); sus paños se abren hacia los costados con un leve balanceo y, al abrirse el centro, aparecen el conejo y el logo letra por letra, con leve inclinación 3D hacia el cursor. Solo lo comestible se levanta al pasar el cursor y se sacude al tocarlo. Abajo, texto deslizante infinito con los productos |
| Concepto | Sección fija estilo Phin Phin: el meron pan se marca, crece y se dora con el scroll, con pasos tipo sticker y temporizador |
| Valores | Cartas en abanico: al tocar una, viaja al centro, crece y se da vuelta con su foto |
| Proverbio | Máscara que sigue al cursor (la «lente» que traduce) |
| Del horno a tus manos | Zoom parallax |
| Productos | Tarjetas apiladas (cards parallax) |
| Itadakimasu | Texto sobre un trazo SVG |
| Galería | Columnas con parallax suave, con fotos de productos y cuadros de marca con el conejo |
| Fidelidad | Tarjeta 3D que se sella con el scroll |
| Pedidos | Líneas elásticas, chat de ejemplo cuyos mensajes aparecen uno a uno, borde curvo |
| Pie | Pie fijo que se descubre al final |

Con «reducir movimiento» activado en el sistema se desactivan el scroll suave, el texto deslizante y los desplazamientos.
