import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { formatPrice, getDiscount } from "../lib/pricing";
import { MAX_COMPARE } from "../store/shopReducer";
import { useShop } from "../store/ShopContext";
import type { Product } from "../types";
import { CloseIcon, Stars } from "./icons";
import { Modal } from "./Overlay";

type Row = { label: string; render: (product: Product) => ReactNode; best?: (products: Product[]) => number };

const rows: Row[] = [
  { label: "Price", render: (p) => formatPrice.format(p.price), best: (ps) => Math.min(...ps.map((p) => p.price)) },
  { label: "Discount", render: (p) => `${getDiscount(p)}%` },
  { label: "Rating", render: (p) => <Stars rating={p.rating} /> },
  { label: "Reviews", render: (p) => p.reviews.toLocaleString("en-IN") },
  { label: "Availability", render: (p) => (p.stock ? `${p.stock} in stock` : "Sold out") },
  { label: "Category", render: (p) => p.category },
  { label: "Highlights", render: (p) => p.specs.join(" · ") },
];

export function CompareTray() {
  const { state, productById, toggleCompare, dispatch } = useShop();
  const [open, setOpen] = useState(false);
  const items = state.compare.map(productById).filter((product): product is Product => product !== undefined);

  const bestPrice = Math.min(...items.map((p) => p.price));
  const bestRating = Math.max(...items.map((p) => p.rating));

  return (
    <>
      <AnimatePresence>
        {items.length > 0 && (
          <motion.div
            className="compare-tray"
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            role="region"
            aria-label="Compare tray"
          >
            <div className="compare-slots">
              {Array.from({ length: MAX_COMPARE }, (_, index) => {
                const product = items[index];
                return product ? (
                  <motion.div layout key={product.id} className="compare-slot">
                    <img src={product.image} alt="" />
                    <span>{product.name}</span>
                    <button type="button" onClick={() => toggleCompare(product)} aria-label={`Remove ${product.name} from compare`}>
                      <CloseIcon width={14} height={14} />
                    </button>
                  </motion.div>
                ) : (
                  <div key={`empty-${index}`} className="compare-slot is-empty">
                    Add a product
                  </div>
                );
              })}
            </div>
            <div className="compare-actions">
              <button type="button" className="text-button" onClick={() => dispatch({ type: "clearCompare" })}>
                Clear
              </button>
              <button type="button" className="primary-button" disabled={items.length < 2} onClick={() => setOpen(true)}>
                Compare {items.length}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal open={open && items.length > 1} onClose={() => setOpen(false)} label="Compare products" className="compare-modal">
        <h2>Compare products</h2>
        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Attribute</span>
                </th>
                {items.map((product) => (
                  <th scope="col" key={product.id}>
                    <img src={product.image} alt="" />
                    <span>{product.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {items.map((product) => {
                    const isBest =
                      (row.label === "Price" && product.price === bestPrice) ||
                      (row.label === "Rating" && product.rating === bestRating);
                    return (
                      <td key={product.id} className={isBest ? "is-best" : ""}>
                        {row.render(product)}
                        {isBest && <span className="best-tag">Best</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </>
  );
}
