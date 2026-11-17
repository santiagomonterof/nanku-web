import type { Metadata, Viewport } from "next";
import { Cherry_Bomb_One, Noto_Sans, Noto_Sans_JP } from "next/font/google";
import AppStateProvider from "@/components/providers/AppState";
import SmoothScroll from "@/components/providers/SmoothScroll";
import { site } from "@/data/site";
import "./globals.scss";

// Tipografías del manual de identidad:
// · Títulos: Cherry Bomb One.
// · Texto: el manual indica Segoe UI Variable, que no se puede servir como fuente web;
//   se usa Noto Sans, su equivalente libre más cercano, para que todos vean lo mismo.
// · Japonés: Kozuka Gothic Pr6N → Noto Sans JP como equivalente libre.
const cherry = Cherry_Bomb_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-cherry",
  display: "swap",
});

const noto = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-noto",
  display: "swap",
});

const notoJp = Noto_Sans_JP({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-noto-jp",
  display: "swap",
  preload: false,
});

const title = `${site.name} — ${site.tagline}`;

export const metadata: Metadata = {
  // Dominio público del sitio (para las imágenes al compartir). Definir NEXT_PUBLIC_SITE_URL al publicar.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Nankuru Naisa",
    "meron pan",
    "melonpan",
    "sata andagi",
    "karintou",
    "postres japoneses",
    "panadería japonesa",
    "Okinawa",
  ],
  openGraph: {
    type: "website",
    locale: "es_BO",
    siteName: site.name,
    title,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#f3efe1",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${cherry.variable} ${noto.variable} ${notoJp.variable}`}>
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <AppStateProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </AppStateProvider>
        {/* Sin JavaScript no hay animaciones: se muestra todo el contenido directamente. */}
        <noscript>
          <style>{`[data-preloader]{display:none!important}[style*="opacity"],[style*="transform"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </body>
    </html>
  );
}
