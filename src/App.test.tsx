import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("StudyBox storefront", () => {
  it("searches, adds to cart, and places an order through checkout", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("Search products", { selector: "#search" }), "gel pen");
    await user.click(await screen.findByRole("button", { name: "Add Matte Black Gel Pen 5-Pack to cart" }));
    expect(screen.getByRole("button", { name: "Cart (1 items)" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cart (1 items)" }));
    const cart = await screen.findByRole("dialog", { name: "Your cart" });
    expect(within(cart).getByText(/more for free delivery/)).toBeInTheDocument();
    await user.type(within(cart).getByLabelText("Promo code"), "FREESHIP");
    await user.click(within(cart).getByRole("button", { name: "Apply" }));
    expect(within(cart).getByText(/FREESHIP applied/)).toBeInTheDocument();
    await user.click(within(cart).getByRole("button", { name: /Checkout/ }));

    const checkout = await screen.findByRole("dialog", { name: "Checkout" });
    await user.click(within(checkout).getByRole("button", { name: "Continue" }));
    expect(within(checkout).getByText("Enter a valid 10-digit mobile number.")).toBeInTheDocument();

    await user.type(within(checkout).getByLabelText("Full name"), "Test Student");
    await user.type(within(checkout).getByLabelText("Mobile number"), "9876543210");
    await user.type(within(checkout).getByLabelText("Address"), "12 College Road, Sector 5");
    await user.type(within(checkout).getByLabelText("City"), "Gwalior");
    await user.type(within(checkout).getByLabelText("PIN code"), "474005");
    await user.click(within(checkout).getByRole("button", { name: "Continue" }));
    await user.click(await within(checkout).findByRole("button", { name: "Continue" }));
    await user.click(await within(checkout).findByRole("button", { name: "Continue" }));
    await user.click(await within(checkout).findByRole("button", { name: /Place order · ₹199/ }));

    expect(await screen.findByText("Order placed!", {}, { timeout: 2000 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cart (0 items)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Your orders (1)" })).toBeInTheDocument();
  });

  it("shows header suggestions and opens quick view from them", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole("combobox", { name: "Search products" }), "backpack");
    const options = within(await screen.findByRole("listbox")).getAllByRole("option");
    expect(options).toHaveLength(2);
    await user.click(options[0]);
    expect(await screen.findByRole("dialog", { name: /Backpack/ })).toBeInTheDocument();
  });

  it("compares two products side by side", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Add Weekly Study Planner to compare" }));
    await user.click(screen.getByRole("button", { name: "Add Classmate Premium Notebook Set to compare" }));
    await user.click(screen.getByRole("button", { name: "Compare 2" }));
    const table = await screen.findByRole("table");
    expect(within(table).getAllByText("Best")).toHaveLength(2);
  });
});
