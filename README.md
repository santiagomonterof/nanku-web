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

Completa los datos de contacto en [`src/data/site.ts`](src/data/site.ts):

| Campo | Qué poner |
| --- | --- |
| `whatsapp` | Número con código de país, solo dígitos (ej. `59170000000`) |
| `instagram` | Usuario sin `@` |
| `mapsUrl` | Enlace de «Compartir» de Google Maps del local |

Mientras estén vacíos, los botones de pedido llevan a la sección «Visítanos» y los enlaces a redes no aparecen.
Al publicar, define también la variable `NEXT_PUBLIC_SITE_URL` con el dominio final.

Las fotos salen del manual de identidad y viven en [`src/assets/images`](src/assets/images).
Para cambiarlas basta reemplazar el archivo conservando el nombre.

## Dónde está cada cosa

| Qué | Dónde |
| --- | --- |
| Horario, dirección, contacto | `src/data/site.ts` |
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
Los efectos siguen las técnicas de los tutoriales de [Olivier Larose](https://blog.olivierlarose.com/tutorials):

| Sección | Efecto |
| --- | --- |
| Carga | Palabras que cambian y cortina con borde curvo |
| Encabezado | Botón de menú magnético y menú lateral con curva |
| Inicio | Logo letra por letra, flotantes con parallax de cursor, texto deslizante infinito |
| Concepto | Texto que se enciende letra por letra con el scroll |
| Proverbio | Máscara que sigue al cursor (la «lente» que traduce) |
| Del horno a tus manos | Zoom parallax |
| Productos | Tarjetas apiladas (cards parallax) |
| Itadakimasu | Texto sobre un trazo SVG |
| Galería | Columnas con parallax suave |
| Fidelidad | Tarjeta 3D que se sella con el scroll |
| Visítanos | Líneas elásticas, parallax de imagen, borde curvo |
| Pie | Pie fijo que se descubre al final |

Con «reducir movimiento» activado en el sistema se desactivan el scroll suave, el texto deslizante y los desplazamientos.
