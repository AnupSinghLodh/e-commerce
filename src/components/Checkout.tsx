import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState, type InputHTMLAttributes } from "react";
import { computeTotals, EXPRESS_DELIVERY_FEE, formatPrice } from "../lib/pricing";
import { useShop } from "../store/ShopContext";
import type { CustomerDetails, DeliverySpeed, Order, PaymentMethod } from "../types";
import { CheckIcon } from "./icons";
import { Modal } from "./Overlay";
import { SummaryRows } from "./Panels";

const steps = ["Details", "Delivery", "Payment", "Review"];

const emptyDetails: CustomerDetails = { name: "", phone: "", address: "", city: "", pincode: "" };

export function validateDetails(details: CustomerDetails) {
  const errors: Partial<Record<keyof CustomerDetails, string>> = {};
  if (details.name.trim().length < 2) errors.name = "Enter your full name.";
  if (!/^[6-9]\d{9}$/.test(details.phone.trim())) errors.phone = "Enter a valid 10-digit mobile number.";
  if (details.address.trim().length < 8) errors.address = "Enter your house, street, and area.";
  if (details.city.trim().length < 2) errors.city = "Enter your city.";
  if (!/^\d{6}$/.test(details.pincode.trim())) errors.pincode = "Enter a 6-digit PIN code.";
  return errors;
}

function deliveryDate(speed: DeliverySpeed) {
  const date = new Date();
  date.setDate(date.getDate() + (speed === "express" ? 1 : 4));
  return date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

function Confetti() {
  const reducedMotion = useReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, index) => ({
        id: index,
        x: (Math.random() - 0.5) * 520,
        y: -(160 + Math.random() * 220),
        rotate: Math.random() * 720 - 360,
        color: ["#7fffd4", "#ff8a5b", "#69a7ff", "#ffc857", "#b79cff", "#c7f464"][index % 6],
        delay: Math.random() * 0.15,
      })),
    []
  );
  if (reducedMotion) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((piece) => (
        <motion.span
          key={piece.id}
          style={{ background: piece.color }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: piece.x, y: [0, piece.y, piece.y + 420], opacity: [1, 1, 0], rotate: piece.rotate }}
          transition={{ duration: 1.8, delay: piece.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

export function Checkout() {
  const { checkoutOpen, setCheckoutOpen, cartLines, state, dispatch } = useShop();
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState<CustomerDetails>(emptyDetails);
  const [touched, setTouched] = useState(false);
  const [speed, setSpeed] = useState<DeliverySpeed>("standard");
  const [payment, setPayment] = useState<PaymentMethod>("upi");
  const [placed, setPlaced] = useState<Order | null>(null);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (checkoutOpen) {
      setStep(0);
      setPlaced(null);
      setTouched(false);
    }
  }, [checkoutOpen]);

  const totals = computeTotals(cartLines, state.promo, speed);
  const errors = validateDetails(details);
  const detailsValid = Object.keys(errors).length === 0;

  const next = () => {
    if (step === 0 && !detailsValid) {
      setTouched(true);
      return;
    }
    setStep((value) => Math.min(value + 1, steps.length - 1));
  };

  const placeOrder = () => {
    setPlacing(true);
    // A short pause so the confirmation feels like a real round trip.
    window.setTimeout(() => {
      const order: Order = {
        id: `SB${Date.now().toString(36).toUpperCase().slice(-6)}`,
        createdAt: new Date().toISOString(),
        lines: cartLines.map(({ product, quantity }) => ({
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity,
        })),
        totals,
        customer: details,
        speed,
        payment,
        promo: state.promo || null,
      };
      dispatch({ type: "placeOrder", order });
      setPlaced(order);
      setPlacing(false);
    }, 700);
  };

  const field = (key: keyof CustomerDetails, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={`field ${key === "address" ? "wide" : ""}`}>
      <label htmlFor={`checkout-${key}`}>{label}</label>
      <input
        id={`checkout-${key}`}
        value={details[key]}
        onChange={(event) => setDetails((current) => ({ ...current, [key]: event.target.value }))}
        aria-invalid={touched && Boolean(errors[key])}
        aria-describedby={touched && errors[key] ? `checkout-${key}-error` : undefined}
        {...props}
      />
      {touched && errors[key] && (
        <small id={`checkout-${key}-error`} className="field-error">
          {errors[key]}
        </small>
      )}
    </div>
  );

  return (
    <Modal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} label="Checkout" className="checkout-modal">
      {placed ? (
        <motion.div className="order-success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <Confetti />
          <motion.div
            className="success-badge"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }}
          >
            <CheckIcon width={36} height={36} />
          </motion.div>
          <h2>Order placed!</h2>
          <p>
            Order <strong>#{placed.id}</strong> arrives by <strong>{deliveryDate(placed.speed)}</strong>. We'll pack it
            right away.
          </p>
          <p className="demo-note">This is a demo store: no payment was taken and nothing will ship.</p>
          <div className="success-actions">
            <button type="button" className="ghost-button" onClick={() => setCheckoutOpen(false)}>
              Keep shopping
            </button>
          </div>
        </motion.div>
      ) : (
        <>
          <h2>Checkout</h2>
          <ol className="stepper" aria-label="Checkout progress">
            {steps.map((label, index) => (
              <li key={label} className={index < step ? "is-done" : index === step ? "is-current" : ""} aria-current={index === step ? "step" : undefined}>
                <span>{index < step ? <CheckIcon width={14} height={14} /> : index + 1}</span>
                {label}
              </li>
            ))}
            <motion.div className="stepper-bar" animate={{ width: `${(step / (steps.length - 1)) * 100}%` }} aria-hidden="true" />
          </ol>

          <div className="checkout-body">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                className="checkout-step"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.22 }}
              >
                {step === 0 && (
                  <form
                    className="field-grid"
                    noValidate
                    onSubmit={(event) => {
                      event.preventDefault();
                      next();
                    }}
                  >
                    {field("name", "Full name", { autoComplete: "name" })}
                    {field("phone", "Mobile number", { inputMode: "numeric", autoComplete: "tel-national", maxLength: 10 })}
                    {field("address", "Address", { autoComplete: "street-address" })}
                    {field("city", "City", { autoComplete: "address-level2" })}
                    {field("pincode", "PIN code", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 6 })}
                    <button type="submit" hidden />
                  </form>
                )}

                {step === 1 && (
                  <div className="option-list" role="radiogroup" aria-label="Delivery speed">
                    {(
                      [
                        ["standard", "Standard delivery", `Arrives ${deliveryDate("standard")}`, totals.subtotal >= 999 || state.promo === "FREESHIP" ? "Free" : formatPrice.format(49)],
                        ["express", "Express delivery", `Arrives ${deliveryDate("express")}`, formatPrice.format(EXPRESS_DELIVERY_FEE)],
                      ] as const
                    ).map(([value, title, detail, price]) => (
                      <label key={value} className={`option ${speed === value ? "is-selected" : ""}`}>
                        <input type="radio" name="speed" checked={speed === value} onChange={() => setSpeed(value)} />
                        <span>
                          <strong>{title}</strong>
                          <small>{detail}</small>
                        </span>
                        <em>{price}</em>
                      </label>
                    ))}
                  </div>
                )}

                {step === 2 && (
                  <div className="option-list" role="radiogroup" aria-label="Payment method">
                    {(
                      [
                        ["upi", "UPI on delivery", "Scan and pay when your order arrives"],
                        ["cod", "Cash on delivery", "Pay in cash at your door"],
                      ] as const
                    ).map(([value, title, detail]) => (
                      <label key={value} className={`option ${payment === value ? "is-selected" : ""}`}>
                        <input type="radio" name="payment" checked={payment === value} onChange={() => setPayment(value)} />
                        <span>
                          <strong>{title}</strong>
                          <small>{detail}</small>
                        </span>
                      </label>
                    ))}
                    <p className="demo-note">Demo store: no payment details are collected.</p>
                  </div>
                )}

                {step === 3 && (
                  <div className="review">
                    <ul className="review-lines">
                      {cartLines.map(({ product, quantity }) => (
                        <li key={product.id}>
                          <img src={product.image} alt="" />
                          <span>
                            {product.name} × {quantity}
                          </span>
                          <strong>{formatPrice.format(product.price * quantity)}</strong>
                        </li>
                      ))}
                    </ul>
                    <div className="review-meta">
                      <p>
                        <span>Deliver to</span>
                        {details.name}, {details.address}, {details.city} {details.pincode}
                      </p>
                      <p>
                        <span>Delivery</span>
                        {speed === "express" ? "Express" : "Standard"} · {deliveryDate(speed)}
                      </p>
                      <p>
                        <span>Payment</span>
                        {payment === "upi" ? "UPI on delivery" : "Cash on delivery"}
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <aside className="checkout-summary">
              <SummaryRows {...totals} />
            </aside>
          </div>

          <div className="checkout-nav">
            <button type="button" className="ghost-button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
              Back
            </button>
            {step < steps.length - 1 ? (
              <button type="button" className="primary-button" onClick={next}>
                Continue
              </button>
            ) : (
              <button type="button" className="primary-button" onClick={placeOrder} disabled={placing || !cartLines.length}>
                {placing ? "Placing order…" : `Place order · ${formatPrice.format(totals.total)}`}
              </button>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
