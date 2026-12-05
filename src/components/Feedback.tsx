import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useShop } from "../store/ShopContext";

export function Toasts() {
  const { toasts, dismissToast } = useShop();
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            className="toast"
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
          >
            <span>{toast.message}</span>
            {toast.actionLabel && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  dismissToast(toast.id);
                }}
              >
                {toast.actionLabel}
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/** Product thumbnails that arc from the clicked card into the header cart. */
export function FlyToCart() {
  const { flights, endFlight } = useShop();
  const reducedMotion = useReducedMotion();

  return (
    <div className="fly-layer" aria-hidden="true">
      {flights.map((flight) => {
        const target = document.getElementById("cart-button")?.getBoundingClientRect();
        if (reducedMotion || !target) {
          queueMicrotask(() => endFlight(flight.id));
          return null;
        }
        const size = 72;
        const startX = flight.from.left + flight.from.width / 2 - size / 2;
        const startY = flight.from.top + flight.from.height / 2 - size / 2;
        const endX = target.left + target.width / 2 - size / 2;
        const endY = target.top + target.height / 2 - size / 2;
        return (
          <motion.img
            key={flight.id}
            src={flight.image}
            alt=""
            className="fly-thumb"
            style={{ width: size, height: size }}
            initial={{ x: startX, y: startY, scale: 1, opacity: 1 }}
            animate={{
              x: [startX, (startX + endX) / 2, endX],
              y: [startY, Math.min(startY, endY) - 120, endY],
              scale: [1, 0.8, 0.25],
              opacity: [1, 1, 0.4],
            }}
            transition={{ duration: 0.85, ease: "easeInOut" }}
            onAnimationComplete={() => endFlight(flight.id)}
          />
        );
      })}
    </div>
  );
}
