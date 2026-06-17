import { defineConfig } from "vite";
import { resolve } from "path";

// Multi-page setup: cada vista es su propio HTML de entrada,
// igual que en Sleep Outside. Vite genera un build estático
// por carpeta, lo que evita necesitar un router de JS.
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        catalog: resolve(__dirname, "catalog/index.html"),
        product: resolve(__dirname, "product_pages/index.html"),
        cart: resolve(__dirname, "cart/index.html"),
        checkout: resolve(__dirname, "checkout/index.html"),
      },
    },
  },
});
