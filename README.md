# Verdant — Web Development Capstone

A specimen-catalog e-commerce front end built with React, Vite, and React
Router. Built to demonstrate a modular architecture, client-side routing,
and a production-tuned build pipeline.

## Architecture

```
src/
  main.jsx              entry point, mounts <App> inside BrowserRouter
  App.jsx                route table, lazy-loaded pages, shared chrome
  index.css              design tokens (color/type/space) + global resets
  context/
    CartContext.jsx       cart state via useReducer, exposed through useCart()
  data/
    products.js           mock catalog "data layer" — swap for a real API
                           without touching any component
  components/
    Header.jsx / .css     nav + cart badge
    Footer.jsx
    ProductCard.jsx / .css the specimen-tag card (signature visual element)
  pages/
    Catalog.jsx            home route, category filtering
    ProductDetail.jsx      /product/:id, reads from data/products.js
    Cart.jsx               /cart, quantity edit + totals
    About.jsx              /about
    NotFound.jsx            catch-all 404
```

Each page owns its own CSS file (co-located), so `cssCodeSplit` in the Vite
config ships only the styles a given route actually needs.

**Why this split:** the data layer (`data/products.js`) and state layer
(`context/CartContext.jsx`) are both UI-agnostic. If you plug in a real
backend (Shopify, Stripe, a headless CMS), only `products.js` changes —
no component imports the data shape directly, they all go through
`getProductById` / the `PRODUCTS` array.

## Client-side routing

Handled by `react-router-dom` (`BrowserRouter` in `main.jsx`, `<Routes>` in
`App.jsx`). Every page component is loaded with `React.lazy`, so navigating
to `/cart` doesn't cost anything until the user actually visits it —
this is route-based code splitting, visible as separate chunks in the
build output.

## Performance / asset optimization

- **Code splitting**: route-level (`React.lazy`) + a dedicated `vendor`
  chunk for React/React Router in `vite.config.js`, so framework code is
  cached separately from app code that changes on every deploy.
- **Minification**: esbuild minification enabled in the Vite build config.
- **Compression**: `vite-plugin-compression2` pre-generates `.gz` and
  `.br` versions of the build output; most hosts (Vercel/Netlify/Render)
  serve these automatically when present.
- **Images**: `loading="lazy"` + explicit `width`/`height` on all product
  images to prevent layout shift and defer off-screen image loads;
  `srcset`-ready query params on the Unsplash URLs for responsive sizing.
- **Fonts**: `preconnect` hints + `display=swap` to avoid blocking first
  paint on webfont load.
- **Bundle analysis**: run `npm run analyze` to generate `dist/stats.html`
  and inspect chunk sizes.

## Local development

```bash
npm install
npm run dev       # http://localhost:5173
```

## Production build

```bash
npm run build      # outputs to dist/
npm run preview    # serve the production build locally to sanity-check it
```

## Deploying live

This repo is pre-configured for all three platforms — pick one:

### Vercel
1. Push this folder to a GitHub repo.
2. Go to vercel.com → **Add New Project** → import the repo.
3. Framework preset: **Vite** (auto-detected). Build command
   `npm run build`, output directory `dist` (auto-filled).
4. Deploy. `vercel.json` in this repo already handles the SPA rewrite
   (so `/product/monstera-deliciosa` doesn't 404 on refresh).

Or via CLI, from this folder:
```bash
npm install -g vercel
vercel --prod
```

### Netlify
1. Push to GitHub, then **Add new site → Import an existing project** on
   app.netlify.com.
2. Build command: `npm run build`. Publish directory: `dist`.
3. `public/_redirects` (copied into `dist` on build) already handles the
   SPA fallback.

Or via CLI:
```bash
npm install -g netlify-cli
netlify deploy --prod --build
```

### Render
1. New → **Static Site** on the Render dashboard, connect the repo.
2. Build command `npm install && npm run build`, publish directory `dist`.
3. `render.yaml` in this repo encodes the same config as infra-as-code if
   you prefer `render.yaml`-based deploys.

After any of these, the platform gives you a public `*.vercel.app`,
`*.netlify.app`, or `*.onrender.com` URL (with the option to attach a
custom domain).
