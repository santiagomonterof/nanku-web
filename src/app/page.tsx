import Concept from "@/components/Concept/Concept";
import Footer from "@/components/Footer/Footer";
import Gallery from "@/components/Gallery/Gallery";
import Header from "@/components/Header/Header";
import Hero from "@/components/Hero/Hero";
import Itadakimasu from "@/components/Itadakimasu/Itadakimasu";
import Lens from "@/components/Lens/Lens";
import Loyalty from "@/components/Loyalty/Loyalty";
import Preloader from "@/components/Preloader/Preloader";
import Products from "@/components/Products/Products";
import Visit from "@/components/Visit/Visit";
import ZoomParallax from "@/components/ZoomParallax/ZoomParallax";
import { products } from "@/data/products";
import { site } from "@/data/site";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Datos estructurados para buscadores: solo lo que consta en el manual de identidad.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Bakery",
  name: site.name,
  alternateName: site.nameJa,
  description: site.description,
  servesCuisine: "Japonesa",
  address: {
    "@type": "PostalAddress",
    streetAddress: `${site.address.line1}. ${site.address.line2}`,
  },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: site.hours.days.map((day) => DAY_NAMES[day]),
    opens: site.hours.open,
    closes: site.hours.close,
  },
  hasMenu: {
    "@type": "Menu",
    hasMenuItem: products.map((product) => ({
      "@type": "MenuItem",
      name: product.name,
      alternateName: product.ja,
      description: product.description,
    })),
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Preloader />
      <Header />
      <main id="contenido">
        <Hero />
        <Concept />
        <Lens />
        <ZoomParallax />
        <Products />
        <Itadakimasu />
        <Gallery />
        <Loyalty />
        <Visit />
      </main>
      <Footer />
    </>
  );
}
