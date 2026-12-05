export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  compareAt: number;
  rating: number;
  reviews: number;
  stock: number;
  badge: string;
  image: string;
  tone: string;
  description: string;
  specs: string[];
};

export type Cart = Record<number, number>;

export type SortKey = "featured" | "priceLow" | "priceHigh" | "rating" | "discount";

export type CartLine = { product: Product; quantity: number };

export type DeliverySpeed = "standard" | "express";

export type PaymentMethod = "upi" | "cod";

export type CustomerDetails = {
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
};

export type Totals = {
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  /** Amount still needed to unlock free standard delivery (0 once unlocked). */
  freeDeliveryGap: number;
};

export type OrderLine = { id: number; name: string; image: string; price: number; quantity: number };

export type Order = {
  id: string;
  createdAt: string;
  lines: OrderLine[];
  totals: Totals;
  customer: CustomerDetails;
  speed: DeliverySpeed;
  payment: PaymentMethod;
  promo: string | null;
};
