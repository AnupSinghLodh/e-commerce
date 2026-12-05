import { describe, expect, it } from "vitest";
import { catalog } from "../data/catalog";
import { initialShopState, MAX_COMPARE, shopReducer } from "./shopReducer";

const product = catalog.find((item) => item.stock === 3)!;
const soldOut = catalog.find((item) => item.stock === 0)!;

describe("shopReducer", () => {
  it("never adds more than the stock and ignores sold-out products", () => {
    let state = shopReducer(initialShopState, { type: "add", product, quantity: 10 });
    expect(state.cart[product.id]).toBe(3);
    state = shopReducer(state, { type: "add", product: soldOut });
    expect(state.cart[soldOut.id]).toBeUndefined();
  });

  it("removes a line when its quantity reaches zero", () => {
    const state = shopReducer(shopReducer(initialShopState, { type: "add", product }), { type: "setQuantity", product, quantity: 0 });
    expect(state.cart).toEqual({});
  });

  it("moves an item from cart to wishlist with save for later", () => {
    const state = shopReducer(shopReducer(initialShopState, { type: "add", product }), { type: "saveForLater", id: product.id });
    expect(state.cart).toEqual({});
    expect(state.wishlist).toEqual([product.id]);
  });

  it(`caps compare at ${MAX_COMPARE} products`, () => {
    const state = catalog.slice(0, 5).reduce((current, item) => shopReducer(current, { type: "toggleCompare", id: item.id }), initialShopState);
    expect(state.compare).toHaveLength(MAX_COMPARE);
  });

  it("keeps recently viewed unique, newest first", () => {
    const state = [1, 2, 1, 3].reduce((current, id) => shopReducer(current, { type: "viewed", id }), initialShopState);
    expect(state.recent).toEqual([3, 1, 2]);
  });
});
