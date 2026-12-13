import About from "./components/About";
import ChalaKhau from "./components/ChalaKhau";
import Gallery from "./components/Gallery";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import MenuSection from "./components/MenuSection";
import OrderBar from "./components/OrderBar";
import OrderSheet from "./components/OrderSheet";
import Stalls from "./components/Stalls";
import SundaySpecial from "./components/SundaySpecial";
import Toaster from "./components/Toaster";
import { CatalogProvider, useCatalog } from "./state/catalog";
import { OrderProvider } from "./state/order";

function Site() {
  const { status, error, reload } = useCatalog();
  return (
    <OrderProvider>
      <Header />
      <Hero />
      <Marquee />
      <main>
        {status === "error" ? (
          <section id="menu" className="bg-brand-beige py-24 text-center">
            <div className="container-page">
              <h2 className="section-title">Menu could not load</h2>
              <p className="mt-3 text-lg text-brand-ink/70">{error}</p>
              <button type="button" onClick={reload} className="mt-6 h-12 rounded-full bg-brand-green px-8 font-display font-bold uppercase text-white">
                Try again
              </button>
            </div>
          </section>
        ) : status === "loading" ? (
          <section id="menu" className="bg-brand-beige py-24 text-center text-lg text-brand-ink/70" aria-busy="true">
            Loading the menu…
          </section>
        ) : (
          <>
            <MenuSection />
            <SundaySpecial />
            <ChalaKhau />
            <Gallery />
            <About />
            <Stalls />
          </>
        )}
      </main>
      <Footer />
      <OrderBar />
      <OrderSheet />
      <Toaster />
    </OrderProvider>
  );
}

export default function App() {
  return (
    <CatalogProvider>
      <Site />
    </CatalogProvider>
  );
}
