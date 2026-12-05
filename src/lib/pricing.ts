import type { CartLine, DeliverySpeed, Product, SortKey, Totals } from "../types";

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const EXPRESS_DELIVERY_FEE = 79;

export const formatPrice = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const getDiscount = (product: Product) =>
  Math.round(((product.compareAt - product.price) / product.compareAt) * 100);

type Promo = { code: string; label: string; percent?: number; minSubtotal?: number; freeDelivery?: boolean };

export const PROMOS: Promo[] = [
  { code: "STUDY10", label: "10% off your order", percent: 10 },
  { code: "BUNDLE15", label: "15% off orders above ₹1,500", percent: 15, minSubtotal: 1500 },
  { code: "FREESHIP", label: "Free standard delivery", freeDelivery: true },
];

export type PromoResult = { promo: Promo | null; message: string; valid: boolean };

export function evaluatePromo(code: string, subtotal: number): PromoResult {
  const clean = code.trim().toUpperCase();
  if (!clean) return { promo: null, message: "", valid: false };
  const promo = PROMOS.find((item) => item.code === clean);
  if (!promo) return { promo: null, message: "That code isn't valid.", valid: false };
  if (promo.minSubtotal && subtotal < promo.minSubtotal) {
    return {
      promo: null,
      message: `Add ${formatPrice.format(promo.minSubtotal - subtotal)} more to use ${promo.code}.`,
      valid: false,
    };
  }
  return { promo, message: `${promo.code} applied: ${promo.label}.`, valid: true };
}

export function computeTotals(lines: CartLine[], promoCode: string, speed: DeliverySpeed = "standard"): Totals {
  const subtotal = lines.reduce((total, line) => total + line.product.price * line.quantity, 0);
  const { promo } = evaluatePromo(promoCode, subtotal);
  const discount = Math.round(promo?.percent ? (subtotal * promo.percent) / 100 : 0);

  const freeStandard = subtotal >= FREE_DELIVERY_THRESHOLD || Boolean(promo?.freeDelivery);
  let delivery = 0;
  if (subtotal > 0) {
    delivery = speed === "express" ? EXPRESS_DELIVERY_FEE : freeStandard ? 0 : STANDARD_DELIVERY_FEE;
  }

  return {
    subtotal,
    discount,
    delivery,
    total: Math.max(subtotal - discount + delivery, 0),
    freeDeliveryGap: freeStandard || subtotal === 0 ? 0 : FREE_DELIVERY_THRESHOLD - subtotal,
  };
}

export type CatalogFilters = {
  query: string;
  category: string;
  maxPrice: number;
  minRating: number;
  inStockOnly: boolean;
  sort: SortKey;
};

export const defaultFilters: CatalogFilters = {
  query: "",
  category: "All",
  maxPrice: 2500,
  minRating: 0,
  inStockOnly: false,
  sort: "featured",
};

export const searchableText = (product: Product) =>
  `${product.name} ${product.category} ${product.description} ${product.specs.join(" ")}`.toLowerCase();

/** Every query word must appear somewhere in the product text, in any order. */
export function matchesQuery(product: Product, query: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const text = searchableText(product);
  return words.every((word) => text.includes(word));
}

export function filterProducts(products: Product[], filters: CatalogFilters) {
  return products
    .filter((product) => filters.category === "All" || product.category === filters.category)
    .filter((product) => product.price <= filters.maxPrice)
    .filter((product) => product.rating >= filters.minRating)
    .filter((product) => (filters.inStockOnly ? product.stock > 0 : true))
    .filter((product) => matchesQuery(product, filters.query))
    .sort((a, b) => {
      switch (filters.sort) {
        case "priceLow":
          return a.price - b.price;
        case "priceHigh":
          return b.price - a.price;
        case "rating":
          return b.rating - a.rating;
        case "discount":
          return getDiscount(b) - getDiscount(a);
        default:
          return b.reviews + b.rating * 100 - (a.reviews + a.rating * 100);
      }
    });
}

export function suggestProducts(products: Product[], query: string, limit = 6) {
  if (!query.trim()) return [];
  const lower = query.trim().toLowerCase();
  return products
    .filter((product) => matchesQuery(product, query))
    .sort((a, b) => Number(b.name.toLowerCase().startsWith(lower)) - Number(a.name.toLowerCase().startsWith(lower)))
    .slice(0, limit);
}

/** Products from the same category first, then cheap add-ons, excluding what is already chosen. */
export function relatedProducts(products: Product[], product: Product, limit = 3) {
  return products
    .filter((item) => item.id !== product.id && item.stock > 0)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category) || a.price - b.price)
    .slice(0, limit);
}
