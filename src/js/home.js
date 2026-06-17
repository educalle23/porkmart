// home.js — renders the hero and featured products on the landing page.

import products from "./data/products.js";
import { renderListWithTemplate, qs } from "./ui.js";
import { addToCart, updateCartBadge } from "./cart.js";

function featuredProductTemplate(product) {
  return `
    <li class="product-card" data-id="${product.id}">
      <img src="${product.image}" alt="${product.name}" loading="lazy" />
      <h3>${product.name}</h3>
      <p class="product-card__price">$${product.pricePerLb.toFixed(2)} / lb</p>
      <button class="btn btn--primary" data-add-to-cart="${product.id}">
        Add to cart
      </button>
    </li>
  `;
}

function init() {
  const featured = products.filter((p) => p.featured);
  const grid = qs("#featured-products");

  if (grid) {
    renderListWithTemplate(featuredProductTemplate, grid, featured);
    grid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-add-to-cart]");
      if (!button) return;
      const product = products.find((p) => p.id === button.dataset.addToCart);
      if (product) addToCart(product);
    });
  }

  updateCartBadge();
}

document.addEventListener("DOMContentLoaded", init);
