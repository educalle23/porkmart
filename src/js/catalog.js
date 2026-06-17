// catalog.js — renders the full catalog grid and wires up the
// search/filter controls (search.js).

import products from "./data/products.js";
import { filterProducts, getUniqueCategories } from "./search.js";
import { renderListWithTemplate, qs } from "./ui.js";
import { addToCart, updateCartBadge } from "./cart.js";

function productCardTemplate(product) {
  const stockLabel = product.inStock ? "In stock" : "Out of stock";
  const stockClass = product.inStock ? "is-available" : "is-out";

  return `
    <li class="product-card" data-id="${product.id}">
      <span class="badge ${stockClass}">${stockLabel}</span>
      <img src="${product.image}" alt="${product.name}" loading="lazy" />
      <h3><a href="/product_pages/?id=${product.id}">${product.name}</a></h3>
      <p class="product-card__price">$${product.pricePerLb.toFixed(2)} / lb</p>
      <button class="btn btn--primary" data-add-to-cart="${product.id}" ${product.inStock ? "" : "disabled"}>
        Add to cart
      </button>
    </li>
  `;
}

function populateCategoryFilter(selectEl) {
  const categories = getUniqueCategories(products);
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    selectEl.appendChild(option);
  });
}

function renderGrid(grid, list) {
  renderListWithTemplate(productCardTemplate, grid, list);
}

function init() {
  const grid = qs("#product-grid");
  const searchInput = qs("#search-input");
  const categorySelect = qs("#category-filter");
  const priceRange = qs("#price-filter");
  const stockCheckbox = qs("#stock-filter");

  if (!grid) return;

  if (categorySelect) populateCategoryFilter(categorySelect);
  renderGrid(grid, products);

  function applyFilters() {
    const filtered = filterProducts(products, {
      query: searchInput?.value ?? "",
      category: categorySelect?.value ?? "all",
      maxPrice: priceRange?.value ? Number(priceRange.value) : Infinity,
      onlyInStock: stockCheckbox?.checked ?? false,
    });
    renderGrid(grid, filtered);
  }

  searchInput?.addEventListener("input", applyFilters);
  categorySelect?.addEventListener("change", applyFilters);
  priceRange?.addEventListener("input", applyFilters);
  stockCheckbox?.addEventListener("change", applyFilters);

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add-to-cart]");
    if (!button) return;
    const product = products.find((p) => p.id === button.dataset.addToCart);
    if (product) addToCart(product);
  });

  updateCartBadge();
}

document.addEventListener("DOMContentLoaded", init);
