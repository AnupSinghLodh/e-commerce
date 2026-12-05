import { motion, useAnimationControls } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useTheme } from "../hooks/useTheme";
import { formatPrice, suggestProducts } from "../lib/pricing";
import { useShop } from "../store/ShopContext";
import { BoxIcon, CartIcon, HeartIcon, MoonIcon, SearchIcon, SunIcon } from "./icons";

function highlight(text: string, query: string) {
  const word = query.trim().split(/\s+/)[0];
  if (!word) return text;
  const index = text.toLowerCase().indexOf(word.toLowerCase());
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + word.length)}</mark>
      {text.slice(index + word.length)}
    </>
  );
}

function SearchBox({ onSearch }: { onSearch: (query: string) => void }) {
  const { products, openQuickView } = useShop();
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const wrapperRef = useRef<HTMLFormElement>(null);
  const suggestions = useMemo(() => suggestProducts(products, value), [products, value]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const showList = open && value.trim().length > 0;

  return (
    <form
      ref={wrapperRef}
      className="header-search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        if (active >= 0 && suggestions[active]) {
          openQuickView(suggestions[active]);
        } else {
          onSearch(value);
        }
        setOpen(false);
      }}
    >
      <SearchIcon />
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search notebooks, pens, planners..."
        value={value}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        onChange={(event) => {
          setValue(event.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((index) => Math.min(index + 1, suggestions.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((index) => Math.max(index - 1, -1));
          } else if (event.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      {showList && (
        <motion.ul
          id={listId}
          role="listbox"
          className="suggestions"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {suggestions.length ? (
            suggestions.map((product, index) => (
              <li
                key={product.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                className={index === active ? "is-active" : ""}
                onMouseEnter={() => setActive(index)}
                onMouseDown={(event) => {
                  event.preventDefault();
                  openQuickView(product);
                  setOpen(false);
                }}
              >
                <img src={product.image} alt="" />
                <span>
                  <strong>{highlight(product.name, value)}</strong>
                  <small>{product.category}</small>
                </span>
                <em>{formatPrice.format(product.price)}</em>
              </li>
            ))
          ) : (
            <li className="suggestion-empty">No products match “{value}”.</li>
          )}
          {suggestions.length > 0 && (
            <li className="suggestion-all">
              <button type="submit" onMouseDown={() => setActive(-1)}>
                See all results for “{value}”
              </button>
            </li>
          )}
        </motion.ul>
      )}
    </form>
  );
}

export default function Header({ onSearch }: { onSearch: (query: string) => void }) {
  const { itemCount, state, openPanel, cartPulse } = useShop();
  const { theme, toggle } = useTheme();
  const controls = useAnimationControls();

  useEffect(() => {
    if (cartPulse) controls.start({ scale: [1, 1.18, 0.94, 1], transition: { duration: 0.5, delay: 0.75 } });
  }, [cartPulse, controls]);

  return (
    <header className="site-header">
      <a href="#top" className="brand" aria-label="The StudyBox home">
        <span>SB</span>
        <b>The StudyBox</b>
      </a>
      <SearchBox onSearch={onSearch} />
      <nav aria-label="Primary navigation">
        <a href="#catalog">Shop</a>
        <a href="#offers">Offers</a>
        <a href="#support">Help</a>
      </nav>
      <div className="header-actions">
        <button className="icon-button" type="button" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
        <button className="icon-button with-count" type="button" onClick={() => openPanel("orders")} aria-label={`Your orders (${state.orders.length})`}>
          <BoxIcon />
          {state.orders.length > 0 && <span>{state.orders.length}</span>}
        </button>
        <button className="icon-button with-count" type="button" onClick={() => openPanel("wishlist")} aria-label={`Wishlist (${state.wishlist.length})`}>
          <HeartIcon />
          {state.wishlist.length > 0 && <span>{state.wishlist.length}</span>}
        </button>
        <motion.button
          id="cart-button"
          className="cart-button"
          type="button"
          animate={controls}
          onClick={() => openPanel("cart")}
          aria-label={`Cart (${itemCount} items)`}
        >
          <CartIcon />
          <span className="cart-label">Cart</span>
          <motion.span key={itemCount} className="cart-count" initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            {itemCount}
          </motion.span>
        </motion.button>
      </div>
    </header>
  );
}
