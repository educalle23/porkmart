# PorkMart

E-commerce platform connecting local pork producers with consumers.
Final project for WDD 330 — Vite + vanilla JavaScript (ES Modules).

## Structure

```
porkmart/
├── index.html               Home
├── catalog/index.html       Catalog with search & filters
├── product_pages/index.html Product detail + recipes (Spoonacular)
├── cart/index.html          Cart (localStorage)
├── checkout/index.html      Multi-step checkout + coverage map (Google Maps)
├── src/
│   ├── js/
│   │   ├── home.js, catalog.js, product.js, cart.js,
│   │   │   checkout.js, maps.js, search.js, ui.js
│   │   └── data/products.js   Static catalog (ES Module)
│   └── css/style.css
└── vite.config.js           Defines the 5 pages as build entry points
```

## 1. Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## 2. API keys

Paste your existing keys into `.env`:

```
VITE_GOOGLE_MAPS_API_KEY=your_real_key
VITE_SPOONACULAR_API_KEY=your_real_key
```

**Important:** `.env` is in `.gitignore` — never commit it to GitHub.

## 3. Push the project to GitHub

```bash
cd porkmart
git init
git add .
git commit -m "Initial PorkMart project setup"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/porkmart.git
git push -u origin main
```

(Create the empty repo on GitHub first, without a README or .gitignore, to avoid push conflicts.)

## 4. Deploy on Render

1. In the [Render Dashboard](https://dashboard.render.com/), click **New +** → **Static Site**.
2. Connect your `porkmart` GitHub repo.
3. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Under **Advanced**, add the environment variables:
   - `VITE_GOOGLE_MAPS_API_KEY`
   - `VITE_SPOONACULAR_API_KEY`
5. Click **Deploy**.

Render automatically rebuilds the site on every push to `main`.

### About multi-page routing on Render

Render serves any resource that actually exists at a given path (for example,
`/catalog/` resolves to `catalog/index.html` because that file exists in the
build). You don't need a `_redirects` file like on Netlify — Render doesn't
support that. If you ever need a custom redirect or rewrite rule, it's
configured from the **Redirects/Rewrites** tab of your Static Site in the
dashboard, no code required.

## Next steps

- Wire up `maps.js` with the real coordinates of your delivery zone.
- Cache Spoonacular responses in `sessionStorage` to avoid hitting the daily rate limit.
- Polish the CSS/UX and add the Figma wireframes.
- Run ESLint and clean up comments before final submission.
