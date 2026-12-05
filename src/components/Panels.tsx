import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { evaluatePromo, FREE_DELIVERY_THRESHOLD, formatPrice } from "../lib/pricing";
import { useShop } from "../store/ShopContext";
import type { Order } from "../types";
import { CheckIcon } from "./icons";
import { Drawer } from "./Overlay";

export function SummaryRows({ subtotal, discount, delivery, total }: { subtotal: number; discount: number; delivery: number; total: number }) {
  return (
    <dl className="summary-box">
      <div>
        <dt>Subtotal</dt>
        <dd>{formatPrice.format(subtotal)}</dd>
      </div>
      {discount > 0 && (
        <div className="is-saving">
          <dt>Discount</dt>
          <dd>− {formatPrice.format(discount)}</dd>
        </div>
      )}
      <div>
        <dt>Delivery</dt>
        <dd>{delivery ? formatPrice.format(delivery) : "Free"}</dd>
      </div>
      <div className="summary-total">
        <dt>Total</dt>
        <dd>{formatPrice.format(total)}</dd>
      </div>
    </dl>
  );
}

export function CartDrawer() {
  const { panel, openPanel, cartLines, totals, state, dispatch, removeFromCart, products, addToCart, setCheckoutOpen, notify } = useShop();
  const [promoInput, setPromoInput] = useState(state.promo);
  const promoResult = evaluatePromo(state.promo, totals.subtotal);

  useEffect(() => setPromoInput(state.promo), [state.promo]);

  const progress = Math.min(100, (totals.subtotal / FREE_DELIVERY_THRESHOLD) * 100);
  const cartIds = new Set(cartLines.map((line) => line.product.id));
  const addOns = products
    .filter((product) => product.price <= 299 && product.stock > 0 && !cartIds.has(product.id))
    .slice(0, 3);

  return (
    <Drawer
      open={panel === "cart"}
      onClose={() => openPanel(null)}
      label="Your cart"
      eyebrow="Checkout"
      footer={
        <>
          <form
            className="promo-box"
            onSubmit={(event) => {
              event.preventDefault();
              dispatch({ type: "setPromo", code: promoInput.trim().toUpperCase() });
            }}
          >
            <label htmlFor="promo">Promo code</label>
            <div>
              <input id="promo" value={promoInput} onChange={(event) => setPromoInput(event.target.value)} placeholder="STUDY10" />
              <button type="submit">Apply</button>
            </div>
            {state.promo && (
              <p className={promoResult.valid ? "promo-ok" : "promo-error"} role="status">
                {promoResult.message}
              </p>
            )}
          </form>
          <SummaryRows {...totals} />
          <button
            className="checkout-button"
            type="button"
            disabled={!cartLines.length}
            onClick={() => {
              openPanel(null);
              setCheckoutOpen(true);
            }}
          >
            Checkout · {formatPrice.format(totals.total)}
          </button>
        </>
      }
    >
      {cartLines.length > 0 && (
        <div className="delivery-progress">
          <p>
            {totals.freeDeliveryGap > 0 ? (
              <>
                Add <strong>{formatPrice.format(totals.freeDeliveryGap)}</strong> more for free delivery
              </>
            ) : (
              <>
                <CheckIcon width={16} height={16} /> You've unlocked free delivery
              </>
            )}
          </p>
          <div className="progress-track">
            <motion.div className="progress-fill" initial={false} animate={{ width: `${progress}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
          </div>
        </div>
      )}

      {cartLines.length ? (
        <ul className="cart-list">
          <AnimatePresence initial={false}>
            {cartLines.map(({ product, quantity }) => (
              <motion.li
                className="cart-line"
                key={product.id}
                layout
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -60, height: 0, marginBottom: 0 }}
              >
                <img src={product.image} alt="" />
                <div>
                  <strong>{product.name}</strong>
                  <span>
                    {formatPrice.format(product.price)} × {quantity} = <b>{formatPrice.format(product.price * quantity)}</b>
                  </span>
                  <div className="cart-line-actions">
                    <div className="quantity-control small">
                      <button
                        type="button"
                        aria-label={`Decrease ${product.name}`}
                        onClick={() =>
                          quantity === 1 ? removeFromCart(product) : dispatch({ type: "setQuantity", product, quantity: quantity - 1 })
                        }
                      >
                        −
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${product.name}`}
                        disabled={quantity >= product.stock}
                        onClick={() => dispatch({ type: "setQuantity", product, quantity: quantity + 1 })}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => {
                        dispatch({ type: "saveForLater", id: product.id });
                        notify({ message: `Moved ${product.name} to your wishlist.` });
                      }}
                    >
                      Save for later
                    </button>
                    <button type="button" className="text-button danger" onClick={() => removeFromCart(product)}>
                      Remove
                    </button>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="empty-panel">
          <strong>Your cart is empty.</strong>
          <p>Add stationery from the catalog and it will appear here.</p>
          <a className="primary-button" href="#catalog" onClick={() => openPanel(null)}>
            Start shopping
          </a>
        </div>
      )}

      {addOns.length > 0 && cartLines.length > 0 && (
        <div className="add-ons">
          <p className="control-label">Quick add-ons under ₹299</p>
          {addOns.map((product) => (
            <div key={product.id} className="add-on">
              <img src={product.image} alt="" />
              <span>{product.name}</span>
              <button type="button" onClick={() => addToCart(product)} aria-label={`Add ${product.name}`}>
                + {formatPrice.format(product.price)}
              </button>
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
}

export function WishlistDrawer() {
  const { panel, openPanel, state, productById, addToCart, toggleWishlist, openQuickView } = useShop();
  const items = state.wishlist.map(productById).filter((product) => product !== undefined);

  return (
    <Drawer open={panel === "wishlist"} onClose={() => openPanel(null)} label="Wishlist" eyebrow="Saved for later">
      {items.length ? (
        <ul className="cart-list">
          <AnimatePresence initial={false}>
            {items.map((product) => (
              <motion.li key={product.id} className="cart-line" layout exit={{ opacity: 0, x: -60 }}>
                <img src={product.image} alt="" />
                <div>
                  <button type="button" className="link-button" onClick={() => openQuickView(product)}>
                    <strong>{product.name}</strong>
                  </button>
                  <span>{formatPrice.format(product.price)}</span>
                  <div className="cart-line-actions">
                    <button
                      type="button"
                      className="small-button"
                      disabled={!product.stock}
                      onClick={() => {
                        addToCart(product);
                        toggleWishlist(product);
                      }}
                    >
                      {product.stock ? "Move to cart" : "Sold out"}
                    </button>
                    <button type="button" className="text-button danger" onClick={() => toggleWishlist(product)}>
                      Remove
                    </button>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="empty-panel">
          <strong>No saved items yet.</strong>
          <p>Tap the heart on any product to save it here.</p>
        </div>
      )}
    </Drawer>
  );
}

const orderSteps = ["Placed", "Packed", "Shipped", "Delivered"];

/** Demo tracking: each stage advances two minutes after the order was placed. */
export function orderStage(order: Order, now = Date.now()) {
  const minutes = (now - new Date(order.createdAt).getTime()) / 60000;
  return Math.min(orderSteps.length - 1, Math.floor(minutes / 2));
}

export function OrdersDrawer() {
  const { panel, openPanel, state } = useShop();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (panel !== "orders") return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, [panel]);

  return (
    <Drawer open={panel === "orders"} onClose={() => openPanel(null)} label="Your orders" eyebrow="Order history">
      {state.orders.length ? (
        <ul className="order-list">
          {state.orders.map((order) => {
            const stage = orderStage(order, now);
            return (
              <li key={order.id} className="order-card">
                <div className="order-head">
                  <strong>#{order.id}</strong>
                  <span>{new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                </div>
                <div className="order-thumbs">
                  {order.lines.map((line) => (
                    <img key={line.id} src={line.image} alt={line.name} title={`${line.name} × ${line.quantity}`} />
                  ))}
                </div>
                <ol className="order-track" aria-label={`Status: ${orderSteps[stage]}`}>
                  {orderSteps.map((step, index) => (
                    <li key={step} className={index <= stage ? "is-done" : ""}>
                      <span />
                      {step}
                    </li>
                  ))}
                </ol>
                <div className="order-foot">
                  <span>
                    {order.speed === "express" ? "Express" : "Standard"} · {order.payment === "upi" ? "UPI on delivery" : "Cash on delivery"}
                  </span>
                  <strong>{formatPrice.format(order.totals.total)}</strong>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty-panel">
          <strong>No orders yet.</strong>
          <p>Orders you place will show up here with live tracking.</p>
        </div>
      )}
    </Drawer>
  );
}
