import type { Cart, Order, Product } from "../types";

export const MAX_COMPARE = 3;
export const MAX_RECENT = 8;

export type ShopState = {
  cart: Cart;
  wishlist: number[];
  compare: number[];
  recent: number[];
  orders: Order[];
  promo: string;
};

export const initialShopState: ShopState = { cart: {}, wishlist: [], compare: [], recent: [], orders: [], promo: "" };

export type ShopAction =
  | { type: "add"; product: Product; quantity?: number }
  | { type: "setQuantity"; product: Product; quantity: number }
  | { type: "remove"; id: number }
  | { type: "toggleWishlist"; id: number }
  | { type: "saveForLater"; id: number }
  | { type: "toggleCompare"; id: number }
  | { type: "clearCompare" }
  | { type: "viewed"; id: number }
  | { type: "setPromo"; code: string }
  | { type: "placeOrder"; order: Order };

const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max));

export function shopReducer(state: ShopState, action: ShopAction): ShopState {
  switch (action.type) {
    case "add": {
      if (!action.product.stock) return state;
      const current = state.cart[action.product.id] ?? 0;
      const quantity = clamp(current + (action.quantity ?? 1), action.product.stock);
      return { ...state, cart: { ...state.cart, [action.product.id]: quantity } };
    }
    case "setQuantity": {
      const quantity = clamp(action.quantity, action.product.stock);
      const cart = { ...state.cart };
      if (quantity === 0) delete cart[action.product.id];
      else cart[action.product.id] = quantity;
      return { ...state, cart };
    }
    case "remove": {
      const cart = { ...state.cart };
      delete cart[action.id];
      return { ...state, cart };
    }
    case "toggleWishlist":
      return {
        ...state,
        wishlist: state.wishlist.includes(action.id)
          ? state.wishlist.filter((id) => id !== action.id)
          : [action.id, ...state.wishlist],
      };
    case "saveForLater": {
      const cart = { ...state.cart };
      delete cart[action.id];
      const wishlist = state.wishlist.includes(action.id) ? state.wishlist : [action.id, ...state.wishlist];
      return { ...state, cart, wishlist };
    }
    case "toggleCompare": {
      if (state.compare.includes(action.id)) {
        return { ...state, compare: state.compare.filter((id) => id !== action.id) };
      }
      if (state.compare.length >= MAX_COMPARE) return state;
      return { ...state, compare: [...state.compare, action.id] };
    }
    case "clearCompare":
      return { ...state, compare: [] };
    case "viewed":
      return { ...state, recent: [action.id, ...state.recent.filter((id) => id !== action.id)].slice(0, MAX_RECENT) };
    case "setPromo":
      return { ...state, promo: action.code };
    case "placeOrder":
      return { ...state, cart: {}, promo: "", orders: [action.order, ...state.orders] };
    default:
      return state;
  }
}
