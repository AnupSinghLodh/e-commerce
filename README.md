# The StudyBox

A modern React e-commerce storefront for stationery products such as notebooks, writing kits, planners, sticky notes, geometry boxes, art supplies, and desk organizers.

## Features

- **Instant search** in the header with live suggestions, highlighted matches, and keyboard navigation (↑ ↓ Enter Esc).
- **Smart filtering**: categories with counts, price ceiling, minimum rating, in-stock toggle, removable filter chips, five sort orders, and grid/list views with animated re-layout.
- **Quick view** modal with quantity picker, stock warnings, and "pairs well with" recommendations.
- **Compare** up to three products side by side, with the best price and rating highlighted.
- **Cart drawer** with a free-delivery progress bar, quick add-ons, save-for-later, undoable removals, and promo codes (`STUDY10`, `BUNDLE15` above ₹1,500, `FREESHIP`).
- **Multi-step checkout**: validated address form, standard or express delivery, pay-on-delivery options, review, and an animated confirmation. No payment is taken.
- **Order history** with a demo tracking timeline (Placed → Packed → Shipped → Delivered).
- **Wishlist**, **recently viewed** strip, and toasts with actions.
- **Dark mode** that follows the system setting and can be toggled.
- **Motion**: fly-to-cart animation, floating hero cards, rotating headline, live offer countdown, skeleton loaders, and spring-animated drawers and modals, all respecting reduced-motion settings.
- Cart, wishlist, compare, recently viewed, orders, and theme persist in localStorage.

## Tech Stack

- React 19 + TypeScript
- Vite
- Motion (animations)
- CSS3 with light and dark design tokens
- Vitest + Testing Library
- Optional Node.js Flipkart affiliate API proxy (development only)

## Tests

```bash
npm test
```

## Run Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:5174/
```

When using official Flipkart credentials, run the API proxy in a second terminal:

```bash
npm run api
```

Then run Vite:

```bash
npm run dev -- --host 127.0.0.1 --port 5174
```

## Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Flipkart Scraper

Run the public-search scraper:

```bash
npm run scrape:flipkart
```

The scraper tries public Flipkart search pages for stationery queries and writes results to:

```text
public/data/products.json
```

If Flipkart returns CAPTCHA or `403`, the script stops safely and records the error. The app then keeps using the local stationery fallback catalog.

## Official Flipkart API Proxy

The frontend calls:

```text
/api/flipkart/search?query=stationery&resultCount=10
```

Vite proxies that request to the local Node backend:

```text
http://127.0.0.1:8787/api/flipkart/search
```

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Add your official Flipkart Affiliate credentials:

```text
FLIPKART_AFFILIATE_ID=your_affiliate_tracking_id
FLIPKART_AFFILIATE_TOKEN=your_affiliate_api_token
FLIPKART_PROXY_PORT=8787
```

These credentials stay on the backend and are never exposed to React. If credentials are missing or the proxy is not running, the app uses the curated catalog in `src/data/catalog.ts`. Production builds always use the curated catalog.

## Pasted Flipkart HTML Import

If you have copied a Flipkart listing page HTML, convert it into catalog data with:

```bash
npm run import:flipkart-html -- /path/to/pasted-text.txt --limit=8
```

This writes normalized products to:

```text
public/data/products.json
```

## Notes

This is a frontend stationery storefront prototype. It is ready to connect with backend services such as product APIs, authentication, payment gateway integration, order management, and admin inventory tools.
