import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useState } from "react";
import { defaultFilters, filterProducts, formatPrice, type CatalogFilters } from "../lib/pricing";
import { useShop } from "../store/ShopContext";
import type { SortKey } from "../types";
import { GridIcon, ListIcon } from "./icons";
import { ProductCard, ProductSkeleton } from "./ProductCard";

type CatalogProps = {
  filters: CatalogFilters;
  setFilters: (update: (current: CatalogFilters) => CatalogFilters) => void;
  loading: boolean;
};

const ratingOptions = [0, 4, 4.5];

export function Catalog({ filters, setFilters, loading }: CatalogProps) {
  const { products } = useShop();
  const [view, setView] = useState<"grid" | "list">("grid");
  const results = useMemo(() => filterProducts(products, filters), [products, filters]);
  const priceCeiling = useMemo(() => Math.ceil(Math.max(...products.map((product) => product.price)) / 100) * 100, [products]);

  const counts = useMemo(() => {
    const map = new Map<string, number>([["All", products.length]]);
    products.forEach((product) => map.set(product.category, (map.get(product.category) ?? 0) + 1));
    return map;
  }, [products]);

  const update = <K extends keyof CatalogFilters>(key: K, value: CatalogFilters[K]) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const activeChips = [
    filters.query && { label: `“${filters.query}”`, clear: () => update("query", "") },
    filters.category !== "All" && { label: filters.category, clear: () => update("category", "All") },
    filters.maxPrice < priceCeiling && { label: `Under ${formatPrice.format(filters.maxPrice)}`, clear: () => update("maxPrice", priceCeiling) },
    filters.minRating > 0 && { label: `${filters.minRating}★ & up`, clear: () => update("minRating", 0) },
    filters.inStockOnly && { label: "In stock", clear: () => update("inStockOnly", false) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const resetAll = () => setFilters(() => ({ ...defaultFilters, maxPrice: priceCeiling, sort: filters.sort }));

  return (
    <section className="storefront" id="catalog">
      <div className="section-heading">
        <span className="eyebrow">Live catalog</span>
        <div>
          <h2>Discover stationery that keeps your study desk moving.</h2>
          <p>Filter by category, budget, and rating, then compare up to three products side by side.</p>
        </div>
      </div>

      <div className="shop-layout">
        <aside className="filters-panel" aria-label="Filters">
          <div>
            <label htmlFor="search">Search products</label>
            <input
              id="search"
              type="search"
              placeholder="Try notebooks, pens, planner..."
              value={filters.query}
              onChange={(event) => update("query", event.target.value)}
            />
          </div>

          <div>
            <p className="control-label">Category</p>
            <LayoutGroup id="categories">
              <div className="category-list">
                {Array.from(counts.keys()).map((item) => (
                  <button
                    className={filters.category === item ? "is-active" : ""}
                    type="button"
                    key={item}
                    aria-pressed={filters.category === item}
                    onClick={() => update("category", item)}
                  >
                    {filters.category === item && <motion.span layoutId="category-pill" className="pill-bg" />}
                    <span>
                      {item} <small>{counts.get(item)}</small>
                    </span>
                  </button>
                ))}
              </div>
            </LayoutGroup>
          </div>

          <div>
            <div className="range-row">
              <label htmlFor="price">Max price</label>
              <strong>{formatPrice.format(filters.maxPrice)}</strong>
            </div>
            <input
              id="price"
              type="range"
              min="100"
              max={priceCeiling}
              step="50"
              value={Math.min(filters.maxPrice, priceCeiling)}
              onChange={(event) => update("maxPrice", Number(event.target.value))}
            />
          </div>

          <div>
            <p className="control-label">Customer rating</p>
            <div className="segmented" role="group" aria-label="Minimum rating">
              {ratingOptions.map((rating) => (
                <button
                  key={rating}
                  type="button"
                  className={filters.minRating === rating ? "is-active" : ""}
                  aria-pressed={filters.minRating === rating}
                  onClick={() => update("minRating", rating)}
                >
                  {rating ? `${rating}★ +` : "Any"}
                </button>
              ))}
            </div>
          </div>

          <label className="switch-row">
            <input type="checkbox" checked={filters.inStockOnly} onChange={(event) => update("inStockOnly", event.target.checked)} />
            <span className="switch" aria-hidden="true" />
            <span>In-stock products only</span>
          </label>

          {activeChips.length > 0 && (
            <button type="button" className="text-button" onClick={resetAll}>
              Clear all filters
            </button>
          )}
        </aside>

        <div className="catalog-panel">
          <div className="catalog-toolbar">
            <p aria-live="polite">
              <strong>{results.length}</strong> {results.length === 1 ? "product" : "products"} found
            </p>
            <div className="toolbar-controls">
              <div className="segmented view-toggle" role="group" aria-label="Layout">
                <button type="button" className={view === "grid" ? "is-active" : ""} aria-pressed={view === "grid"} onClick={() => setView("grid")} aria-label="Grid view">
                  <GridIcon />
                </button>
                <button type="button" className={view === "list" ? "is-active" : ""} aria-pressed={view === "list"} onClick={() => setView("list")} aria-label="List view">
                  <ListIcon />
                </button>
              </div>
              <select aria-label="Sort products" value={filters.sort} onChange={(event) => update("sort", event.target.value as SortKey)}>
                <option value="featured">Featured</option>
                <option value="priceLow">Price: low to high</option>
                <option value="priceHigh">Price: high to low</option>
                <option value="rating">Highest rated</option>
                <option value="discount">Biggest discount</option>
              </select>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="active-chips">
              <AnimatePresence>
                {activeChips.map((chip) => (
                  <motion.button
                    key={chip.label}
                    type="button"
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={chip.clear}
                    aria-label={`Remove filter ${chip.label}`}
                  >
                    {chip.label} <span aria-hidden="true">×</span>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          )}

          <motion.div layout className={`product-grid ${view === "list" ? "is-list" : ""}`}>
            {loading ? (
              Array.from({ length: 6 }, (_, index) => <ProductSkeleton key={index} />)
            ) : results.length ? (
              <AnimatePresence mode="popLayout">
                {results.map((product) => (
                  <ProductCard key={product.id} product={product} view={view} />
                ))}
              </AnimatePresence>
            ) : (
              <motion.div className="empty-state" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <strong>No products match these filters.</strong>
                <p>Try a different search or widen your price range.</p>
                <button type="button" className="primary-button" onClick={resetAll}>
                  Reset filters
                </button>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function RecentlyViewed() {
  const { state, productById, openQuickView } = useShop();
  const items = state.recent.map(productById).filter((product) => product !== undefined);
  if (!items.length) return null;

  return (
    <section className="recent-strip" aria-label="Recently viewed">
      <div className="strip-heading">
        <span className="eyebrow">Recently viewed</span>
      </div>
      <div className="strip-scroller">
        {items.map((product) => (
          <motion.button key={product.id} type="button" whileHover={{ y: -4 }} onClick={() => openQuickView(product)}>
            <img src={product.image} alt="" />
            <span>{product.name}</span>
            <strong>{formatPrice.format(product.price)}</strong>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
