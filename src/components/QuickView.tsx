import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { formatPrice, getDiscount, relatedProducts } from "../lib/pricing";
import { MAX_COMPARE } from "../store/shopReducer";
import { useShop } from "../store/ShopContext";
import { CompareIcon, HeartIcon, Stars } from "./icons";
import { Modal } from "./Overlay";
import { StockNote } from "./ProductCard";

export function QuickView() {
  const { quickView: product, openQuickView, products, state, addToCart, toggleWishlist, toggleCompare } = useShop();
  const [quantity, setQuantity] = useState(1);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => setQuantity(1), [product?.id]);

  const close = () => openQuickView(null);
  const related = product ? relatedProducts(products, product) : [];
  const inCart = product ? state.cart[product.id] ?? 0 : 0;
  const maxAddable = product ? Math.max(product.stock - inCart, 0) : 0;

  return (
    <Modal open={Boolean(product)} onClose={close} label={product ? product.name : "Product"} className="quick-view">
      {product && (
        <AnimatePresence mode="wait">
          <motion.div
            key={product.id}
            className="quick-view-grid"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div className={`quick-media tone-${product.tone}`}>
              <img ref={imageRef} src={product.image} alt={product.name} />
              <span className="badge">{product.badge}</span>
            </div>
            <div className="quick-info">
              <span className="eyebrow">{product.category}</span>
              <h2>{product.name}</h2>
              <div className="rating-row">
                <Stars rating={product.rating} />
                <span>
                  {product.rating} · {product.reviews.toLocaleString("en-IN")} reviews
                </span>
              </div>
              <div className="price-row big">
                <div>
                  <strong>{formatPrice.format(product.price)}</strong>
                  <s>{formatPrice.format(product.compareAt)}</s>
                  <em>Save {getDiscount(product)}%</em>
                </div>
              </div>
              <p>{product.description}</p>
              <ul className="spec-list">
                {product.specs.map((spec) => (
                  <li key={spec}>{spec}</li>
                ))}
              </ul>
              <StockNote stock={product.stock} />

              <div className="quick-actions">
                <div className="quantity-control" aria-label="Quantity">
                  <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">
                    −
                  </button>
                  <span aria-live="polite">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.min(maxAddable || 1, value + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="primary-button"
                  disabled={!maxAddable}
                  onClick={() => addToCart(product, Math.min(quantity, maxAddable), imageRef.current)}
                >
                  {!product.stock ? "Sold out" : !maxAddable ? "Max in cart" : `Add ${quantity} to cart`}
                </button>
                <button
                  type="button"
                  className={`icon-button ${state.wishlist.includes(product.id) ? "is-wished" : ""}`}
                  onClick={() => toggleWishlist(product)}
                  aria-pressed={state.wishlist.includes(product.id)}
                  aria-label="Save to wishlist"
                >
                  <HeartIcon filled={state.wishlist.includes(product.id)} />
                </button>
                <button
                  type="button"
                  className={`icon-button ${state.compare.includes(product.id) ? "is-active" : ""}`}
                  onClick={() => toggleCompare(product)}
                  aria-pressed={state.compare.includes(product.id)}
                  aria-label={`Compare (up to ${MAX_COMPARE})`}
                >
                  <CompareIcon />
                </button>
              </div>

              {related.length > 0 && (
                <div className="related">
                  <p className="control-label">Pairs well with</p>
                  <div className="related-list">
                    {related.map((item) => (
                      <button key={item.id} type="button" onClick={() => openQuickView(item)}>
                        <img src={item.image} alt="" />
                        <span>{item.name}</span>
                        <strong>{formatPrice.format(item.price)}</strong>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </Modal>
  );
}
