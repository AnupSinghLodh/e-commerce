import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { catalog } from "../data/catalog";
import { computeTotals } from "../lib/pricing";
import { readStored, writeStored } from "../lib/storage";
import type { CartLine, Product, Totals } from "../types";
import { initialShopState, MAX_COMPARE, shopReducer, type ShopAction, type ShopState } from "./shopReducer";

const STORAGE_KEY = "the-studybox-state-v2";

export type Toast = { id: number; message: string; actionLabel?: string; onAction?: () => void };

export type Panel = "cart" | "wishlist" | "orders" | null;

type ShopContextValue = {
  state: ShopState;
  products: Product[];
  productById: (id: number) => Product | undefined;
  cartLines: CartLine[];
  itemCount: number;
  totals: Totals;
  dispatch: (action: ShopAction) => void;
  addToCart: (product: Product, quantity?: number, origin?: HTMLElement | null) => void;
  toggleWishlist: (product: Product) => void;
  toggleCompare: (product: Product) => void;
  removeFromCart: (product: Product) => void;
  toasts: Toast[];
  notify: (toast: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;
  panel: Panel;
  openPanel: (panel: Panel) => void;
  quickView: Product | null;
  openQuickView: (product: Product | null) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  flights: Flight[];
  endFlight: (id: number) => void;
  cartPulse: number;
};

export type Flight = { id: number; image: string; from: DOMRect };

const ShopContext = createContext<ShopContextValue | null>(null);

function loadInitialState(): ShopState {
  const stored = readStored<Partial<ShopState>>(STORAGE_KEY, {});
  return { ...initialShopState, ...stored };
}

export function ShopProvider({ children, products = catalog }: { children: ReactNode; products?: Product[] }) {
  const [state, dispatch] = useReducer(shopReducer, undefined, loadInitialState);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [panel, setPanel] = useState<Panel>(null);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [cartPulse, setCartPulse] = useState(0);
  const nextId = useRef(1);

  useEffect(() => writeStored(STORAGE_KEY, state), [state]);

  const byId = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
  const productById = useCallback((id: number) => byId.get(id), [byId]);

  const cartLines = useMemo(
    () =>
      Object.entries(state.cart)
        .map(([id, quantity]) => {
          const product = byId.get(Number(id));
          return product ? { product, quantity } : null;
        })
        .filter((line): line is CartLine => line !== null),
    [state.cart, byId]
  );

  const totals = useMemo(() => computeTotals(cartLines, state.promo), [cartLines, state.promo]);
  const itemCount = cartLines.reduce((total, line) => total + line.quantity, 0);

  const dismissToast = useCallback((id: number) => setToasts((current) => current.filter((toast) => toast.id !== id)), []);

  const notify = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = nextId.current++;
      setToasts((current) => [...current.slice(-2), { ...toast, id }]);
      window.setTimeout(() => dismissToast(id), 4000);
    },
    [dismissToast]
  );

  const addToCart = useCallback(
    (product: Product, quantity = 1, origin?: HTMLElement | null) => {
      if (!product.stock) return;
      const already = state.cart[product.id] ?? 0;
      if (already >= product.stock) {
        notify({ message: `Only ${product.stock} of ${product.name} in stock.` });
        return;
      }
      dispatch({ type: "add", product, quantity });
      setCartPulse((value) => value + 1);
      if (origin) {
        const id = nextId.current++;
        setFlights((current) => [...current, { id, image: product.image, from: origin.getBoundingClientRect() }]);
      }
      notify({ message: `Added ${product.name} to your cart.`, actionLabel: "View cart", onAction: () => setPanel("cart") });
    },
    [notify, state.cart]
  );

  const removeFromCart = useCallback(
    (product: Product) => {
      const quantity = state.cart[product.id] ?? 0;
      dispatch({ type: "remove", id: product.id });
      notify({
        message: `Removed ${product.name}.`,
        actionLabel: "Undo",
        onAction: () => dispatch({ type: "setQuantity", product, quantity }),
      });
    },
    [notify, state.cart]
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      const saved = state.wishlist.includes(product.id);
      dispatch({ type: "toggleWishlist", id: product.id });
      notify({ message: saved ? `Removed ${product.name} from your wishlist.` : `Saved ${product.name} to your wishlist.` });
    },
    [notify, state.wishlist]
  );

  const toggleCompare = useCallback(
    (product: Product) => {
      if (!state.compare.includes(product.id) && state.compare.length >= MAX_COMPARE) {
        notify({ message: `You can compare up to ${MAX_COMPARE} products at a time.` });
        return;
      }
      dispatch({ type: "toggleCompare", id: product.id });
    },
    [notify, state.compare]
  );

  const openQuickView = useCallback((product: Product | null) => {
    setQuickView(product);
    if (product) dispatch({ type: "viewed", id: product.id });
  }, []);

  const endFlight = useCallback((id: number) => setFlights((current) => current.filter((flight) => flight.id !== id)), []);

  const value: ShopContextValue = {
    state,
    products,
    productById,
    cartLines,
    itemCount,
    totals,
    dispatch,
    addToCart,
    toggleWishlist,
    toggleCompare,
    removeFromCart,
    toasts,
    notify,
    dismissToast,
    panel,
    openPanel: setPanel,
    quickView,
    openQuickView,
    checkoutOpen,
    setCheckoutOpen,
    flights,
    endFlight,
    cartPulse,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider");
  return context;
}
