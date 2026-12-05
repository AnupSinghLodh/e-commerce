import { describe, expect, it } from "vitest";
import { catalog } from "../data/catalog";
import { computeTotals, defaultFilters, evaluatePromo, filterProducts, suggestProducts } from "./pricing";

const byId = (id: number) => catalog.find((product) => product.id === id)!;

describe("computeTotals", () => {
  it("charges standard delivery below the free threshold and shows the gap", () => {
    const totals = computeTotals([{ product: byId(8), quantity: 1 }], "");
    expect(totals).toMatchObject({ subtotal: 199, discount: 0, delivery: 49, total: 248, freeDeliveryGap: 800 });
  });

  it("makes standard delivery free at ₹999 and above", () => {
    const totals = computeTotals([{ product: byId(1), quantity: 2 }, { product: byId(16), quantity: 1 }], "");
    expect(totals.delivery).toBe(0);
    expect(totals.freeDeliveryGap).toBe(0);
  });

  it("applies STUDY10 and charges express delivery even when standard is free", () => {
    const totals = computeTotals([{ product: byId(14), quantity: 1 }], "study10", "express");
    expect(totals).toMatchObject({ subtotal: 1299, discount: 130, delivery: 79, total: 1248 });
  });

  it("FREESHIP removes the standard delivery fee", () => {
    expect(computeTotals([{ product: byId(8), quantity: 1 }], "FREESHIP").delivery).toBe(0);
  });

  it("charges nothing for an empty cart", () => {
    expect(computeTotals([], "STUDY10")).toMatchObject({ subtotal: 0, delivery: 0, total: 0 });
  });
});

describe("evaluatePromo", () => {
  it("rejects unknown codes and explains minimum spends", () => {
    expect(evaluatePromo("NOPE", 500)).toMatchObject({ valid: false, message: "That code isn't valid." });
    expect(evaluatePromo("BUNDLE15", 1000).message).toMatch(/Add ₹500 more/);
    expect(evaluatePromo("BUNDLE15", 1600).valid).toBe(true);
  });
});

describe("filterProducts", () => {
  it("matches every query word in any order", () => {
    const names = filterProducts(catalog, { ...defaultFilters, query: "pen gel" }).map((product) => product.name);
    expect(names).toEqual(["Matte Black Gel Pen 5-Pack"]);
  });

  it("combines category, rating, stock and sort filters", () => {
    const results = filterProducts(catalog, {
      ...defaultFilters,
      category: "Art Supplies",
      minRating: 4.5,
      inStockOnly: true,
      sort: "priceLow",
    });
    expect(results.every((product) => product.category === "Art Supplies" && product.rating >= 4.5 && product.stock > 0)).toBe(true);
    expect(results.map((product) => product.price)).toEqual([...results.map((product) => product.price)].sort((a, b) => a - b));
  });

  it("ranks name-prefix matches first in suggestions", () => {
    expect(suggestProducts(catalog, "calc")[0].name).toBe("Scientific Desk Calculator");
    expect(suggestProducts(catalog, "")).toEqual([]);
  });
});
