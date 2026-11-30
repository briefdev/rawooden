# rawooden

Static prototype for **روائع النحت** (rawooden.com), direction "The Gallery": arch frames crowned with the logo's gold ornament, plus tree rings in the story section.

- `site/`: static HTML + CSS + vanilla JS (GSAP, ScrollTrigger and Lenis loaded from a CDN)
  - `index.html` home · `shop.html` listing with filters · `product.html?id=` product page
  - `js/products.js` holds the product sample pulled from the current store (easy to replace)
  - Cart is stored in `localStorage`; checkout is a placeholder
- `design-brief.md`: the approved design brief
- `assets-source/`: original logo

Run locally: `cd site && python3 -m http.server 8765`, then open http://127.0.0.1:8765
