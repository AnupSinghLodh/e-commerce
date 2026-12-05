import { motion } from "motion/react";
import { useRef } from "react";
import { formatPrice, getDiscount } from "../lib/pricing";
import { useShop } from "../store/ShopContext";
import type { Product } from "../types";
import { CompareIcon, EyeIcon, HeartIcon, Stars } from "./icons";

export function StockNote({ stock }: { stock: number }) {
  if (stock === 0) return <span className="stock-note is-out">Out of stock</span>;
  if (stock <= 5) return <span className="stock-note is-low">Only {stock} left</span>;
  return <span className="stock-note">In stock</span>;
}

export function ProductCard({ product, view }: { product: Product; view: "grid" | "list" }) {
  const { state, addToCart, toggleWishlist, toggleCompare, openQuickView } = useShop();
  const imageRef = useRef<HTMLImageElement>(null);
  const wished = state.wishlist.includes(product.id);
  const comparing = state.compare.includes(product.id);
  const inCart = state.cart[product.id] ?? 0;

  return (
    <motion.article
      layout
      className={`product-card tone-${product.tone} view-${view}`}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
    >
      <div className="product-media">
        <img ref={imageRef} src={product.image} alt={product.name} loading="lazy" />
        <span className="badge">{product.badge}</span>
        <motion.button
          className={`wishlist-button ${wished ? "is-wished" : ""}`}
          type="button"
          whileTap={{ scale: 0.8 }}
          animate={wished ? { scale: [1, 1.3, 1] } : { scale: 1 }}
          onClick={() => toggleWishlist(product)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        >
          <HeartIcon filled={wished} />
        </motion.button>
        <div className="media-actions">
          <button type="button" onClick={() => openQuickView(product)} aria-label={`Quick view ${product.name}`}>
            <EyeIcon /> Quick view
          </button>
          <button
            type="button"
            className={comparing ? "is-active" : ""}
            onClick={() => toggleCompare(product)}
            aria-pressed={comparing}
            aria-label={comparing ? `Remove ${product.name} from compare` : `Add ${product.name} to compare`}
          >
            <CompareIcon /> {comparing ? "Comparing" : "Compare"}
          </button>
        </div>
      </div>

      <div className="product-content">
        <div className="product-meta">
          <span>{product.category}</span>
          <StockNote stock={product.stock} />
        </div>
        <h3>
          <button type="button" className="link-button" onClick={() => openQuickView(product)}>
            {product.name}
          </button>
        </h3>
        <div className="rating-row">
          <Stars rating={product.rating} />
          <span>
            {product.rating} · {product.reviews.toLocaleString("en-IN")} reviews
          </span>
        </div>
        <p>{product.description}</p>
        <div className="spec-row">
          {product.specs.map((spec) => (
            <span key={spec}>{spec}</span>
          ))}
        </div>
        <div className="price-row">
          <div>
            <strong>{formatPrice.format(product.price)}</strong>
            <s>{formatPrice.format(product.compareAt)}</s>
            <em>{getDiscount(product)}% off</em>
          </div>
          <motion.button
            type="button"
            className="add-button"
            whileTap={{ scale: 0.94 }}
            onClick={() => addToCart(product, 1, imageRef.current)}
            disabled={!product.stock}
            aria-label={product.stock ? `Add ${product.name} to cart` : `${product.name} is sold out`}
          >
            {!product.stock ? "Sold out" : inCart ? `In cart · ${inCart}` : "Add to cart"}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

export function ProductSkeleton() {
  return (
    <div className="product-card skeleton" aria-hidden="true">
      <div className="product-media shimmer" />
      <div className="product-content">
        <span className="shimmer line short" />
        <span className="shimmer line" />
        <span className="shimmer line" />
        <span className="shimmer line short" />
      </div>
    </div>
  );
}
