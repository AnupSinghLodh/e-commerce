import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { CloseIcon } from "./icons";

function useOverlayBehaviour(open: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  // Callers pass inline closures; keep the latest one without re-running the open/close effect.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("scroll-locked");
    // Move focus into the dialog so keyboard and screen reader users land in it.
    const frame = requestAnimationFrame(() => panelRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("scroll-locked");
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return panelRef;
}

type OverlayProps = { open: boolean; onClose: () => void; label: string; children: ReactNode; className?: string };

export function Modal({ open, onClose, label, children, className = "" }: OverlayProps) {
  const panelRef = useOverlayBehaviour(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="overlay-backdrop" type="button" aria-label="Close" onClick={onClose} tabIndex={-1} />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            className={`modal-panel ${className}`}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
          >
            <button className="icon-button overlay-close" type="button" onClick={onClose} aria-label={`Close ${label}`}>
              <CloseIcon />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Drawer({
  open,
  onClose,
  label,
  eyebrow,
  children,
  footer,
}: OverlayProps & { eyebrow: string; footer?: ReactNode }) {
  const panelRef = useOverlayBehaviour(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay drawer-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="overlay-backdrop" type="button" aria-label="Close" onClick={onClose} tabIndex={-1} />
          <motion.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            className="drawer-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 34 }}
          >
            <header className="drawer-header">
              <div>
                <span className="eyebrow">{eyebrow}</span>
                <h2>{label}</h2>
              </div>
              <button className="icon-button" type="button" onClick={onClose} aria-label={`Close ${label}`}>
                <CloseIcon />
              </button>
            </header>
            <div className="drawer-body">{children}</div>
            {footer && <footer className="drawer-footer">{footer}</footer>}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
