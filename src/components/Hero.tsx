import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { categoryTiles } from "../data/catalog";
import { formatPrice } from "../lib/pricing";
import { useShop } from "../store/ShopContext";

const rotatingWords = ["notebooks", "planners", "art kits", "exam kits", "backpacks"];

function useRotatingWord(enabled: boolean) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % rotatingWords.length), 2200);
    return () => window.clearInterval(timer);
  }, [enabled]);
  return rotatingWords[index];
}

function useCountdownToMidnight() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const seconds = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map((part) =>
    String(part).padStart(2, "0")
  );
}

export function Hero() {
  const reducedMotion = useReducedMotion() ?? false;
  const word = useRotatingWord(!reducedMotion);
  const { products, openQuickView } = useShop();
  const floating = [products[2], products[10], products[17]].filter(Boolean);

  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <motion.span className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          Stationery for focused students
        </motion.span>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          Everything your desk needs, from{" "}
          <span className="rotating-word">
            <AnimatePresence mode="wait">
              <motion.span
                key={word}
                initial={{ y: "60%", opacity: 0, filter: "blur(6px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: "-60%", opacity: 0, filter: "blur(6px)" }}
                transition={{ duration: 0.35 }}
              >
                {word}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}>
          Search with instant suggestions, compare products side by side, and check out in a few taps. Free delivery
          above {formatPrice.format(999)}.
        </motion.p>
        <motion.div className="hero-actions" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
          <a className="primary-button" href="#catalog">
            Shop the catalog
          </a>
          <a className="ghost-button" href="#offers">
            Today's offers
          </a>
        </motion.div>
        <dl className="hero-stats">
          <div>
            <dt>Products</dt>
            <dd>{products.length}+</dd>
          </div>
          <div>
            <dt>Categories</dt>
            <dd>{categoryTiles.length}</dd>
          </div>
          <div>
            <dt>Avg. rating</dt>
            <dd>4.6★</dd>
          </div>
        </dl>
      </div>

      <div className="hero-visual" aria-label="Featured products">
        <div className="hero-blob" aria-hidden="true" />
        {floating.map((product, index) => (
          <motion.button
            type="button"
            key={product.id}
            className={`float-card float-card-${index}`}
            onClick={() => openQuickView(product)}
            initial={{ opacity: 0, y: 40, rotate: 0 }}
            animate={
              reducedMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 1, y: [0, -14, 0], rotate: [(index - 1) * 3, (index - 1) * 3 + 1.5, (index - 1) * 3] }
            }
            transition={
              reducedMotion
                ? { duration: 0.3 }
                : { opacity: { delay: 0.2 + index * 0.15 }, y: { duration: 5 + index, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 7, repeat: Infinity } }
            }
            whileHover={{ scale: 1.04 }}
          >
            <img src={product.image} alt="" />
            <span>
              <strong>{product.name}</strong>
              <em>{formatPrice.format(product.price)}</em>
            </span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}

export function DealBanner() {
  const [hours, minutes, seconds] = useCountdownToMidnight();
  return (
    <section className="deal-banner" id="offers" aria-label="Today's offers">
      <div>
        <span className="eyebrow on-dark">Super Saver · ends tonight</span>
        <strong>Extra 10% off on study essentials</strong>
        <p>
          Use <code>STUDY10</code> on any order, <code>BUNDLE15</code> above ₹1,500, or <code>FREESHIP</code> for free
          delivery.
        </p>
      </div>
      <div className="countdown" aria-label={`Offer ends in ${hours} hours ${minutes} minutes`}>
        {[
          [hours, "hrs"],
          [minutes, "min"],
          [seconds, "sec"],
        ].map(([value, label]) => (
          <div key={label}>
            <motion.strong key={value} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              {value}
            </motion.strong>
            <small>{label}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CategoryRail({ active, onSelect }: { active: string; onSelect: (category: string) => void }) {
  const { products } = useShop();
  return (
    <section className="category-rail" aria-label="Shop by category">
      {categoryTiles.map((tile, index) => (
        <motion.button
          type="button"
          key={tile.name}
          className={active === tile.name ? "is-active" : ""}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.05 }}
          whileHover={{ y: -4 }}
          onClick={() => {
            onSelect(tile.name);
            document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <span>{tile.short}</span>
          <strong>{tile.name}</strong>
          <small>
            {tile.detail} · {products.filter((product) => product.category === tile.name).length} items
          </small>
        </motion.button>
      ))}
    </section>
  );
}
