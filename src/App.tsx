import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { Catalog, RecentlyViewed } from "./components/Catalog";
import { Checkout } from "./components/Checkout";
import { CompareTray } from "./components/Compare";
import { FlyToCart, Toasts } from "./components/Feedback";
import Header from "./components/Header";
import { CategoryRail, DealBanner, Hero } from "./components/Hero";
import { CartDrawer, OrdersDrawer, WishlistDrawer } from "./components/Panels";
import { QuickView } from "./components/QuickView";
import { catalog } from "./data/catalog";
import { defaultFilters, type CatalogFilters } from "./lib/pricing";
import { ShopProvider } from "./store/ShopContext";
import type { Product } from "./types";

/**
 * In development the optional Flipkart affiliate proxy (scripts/flipkart-proxy.mjs) can supply live products.
 * Production always serves the curated catalog.
 */
async function loadCatalog(): Promise<Product[]> {
  if (import.meta.env.DEV) {
    try {
      const response = await fetch("/api/flipkart/search?query=stationery&resultCount=24");
      if (response.ok) {
        const feed = (await response.json()) as { products?: Product[] };
        if (feed.products?.length) return feed.products;
      }
    } catch {
      // The proxy is optional; fall back to the curated catalog.
    }
  }
  return catalog;
}

function Storefront({ loading }: { loading: boolean }) {
  const [filters, setFiltersState] = useState<CatalogFilters>(defaultFilters);
  const setFilters = useCallback((update: (current: CatalogFilters) => CatalogFilters) => setFiltersState(update), []);

  const search = (query: string) => {
    setFilters((current) => ({ ...current, query, category: "All" }));
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#catalog">
        Skip to products
      </a>
      <Header onSearch={search} />
      <main>
        <Hero />
        <CategoryRail active={filters.category} onSelect={(category) => setFilters((current) => ({ ...current, category }))} />
        <DealBanner />
        <Catalog filters={filters} setFilters={setFilters} loading={loading} />
        <RecentlyViewed />
        <FeatureSection />
      </main>
      <Footer />

      <QuickView />
      <CartDrawer />
      <WishlistDrawer />
      <OrdersDrawer />
      <Checkout />
      <CompareTray />
      <Toasts />
      <FlyToCart />
    </div>
  );
}

function FeatureSection() {
  const features = [
    ["Instant search", "Suggestions appear as you type, with keyboard navigation and highlighted matches."],
    ["Compare side by side", "Pick up to three products and see price, rating, and stock in one table."],
    ["Smart cart", "Promo codes, a free-delivery tracker, add-ons, and save-for-later, all saved in your browser."],
    ["Guided checkout", "Address validation, delivery speed, and pay-on-delivery options, with order tracking after."],
  ];

  return (
    <section className="feature-section">
      <div className="section-heading">
        <span className="eyebrow">Store experience</span>
        <div>
          <h2>Built like a product team would ship it.</h2>
          <p>Every interaction supports the buying journey instead of decorating around it.</p>
        </div>
      </div>
      <div className="feature-grid">
        {features.map(([title, body], index) => (
          <motion.article
            key={title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: index * 0.08 }}
            whileHover={{ y: -6 }}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </motion.article>
        ))}
      </div>
      <motion.div
        className="support-band"
        id="support"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
      >
        <div>
          <span className="eyebrow on-dark">Support desk</span>
          <strong>Need help building a study kit?</strong>
          <p>Ask about notebook bundles, exam kits, art supply combos, or returns.</p>
        </div>
        <a href="mailto:asingh29240@gmail.com">Contact the StudyBox team</a>
      </motion.div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <span>© {new Date().getFullYear()} The StudyBox · A demo storefront by Anup Singh Lodh</span>
      <span>Photos from Unsplash</span>
    </footer>
  );
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(catalog);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    loadCatalog().then((loaded) => {
      if (cancelled) return;
      setProducts(loaded);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ShopProvider products={products}>
      <Storefront loading={loading} />
    </ShopProvider>
  );
}
