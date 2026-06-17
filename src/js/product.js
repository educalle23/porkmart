// product.js — renders a single product's detail view and fetches
// recipe ideas from the Spoonacular API based on the cut type.

import products from "./data/products.js";
import { qs, showSpinner, hideSpinner, showToast } from "./ui.js";
import { addToCart, updateCartBadge } from "./cart.js";

function getProductIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function renderProductDetail(product) {
  const container = qs("#product-detail");
  if (!container) return;

  container.innerHTML = `
    <img src="${product.image}" alt="${product.name}" />
    <div class="product-detail__info">
      <h1>${product.name}</h1>
      <p class="product-detail__price">$${product.pricePerLb.toFixed(2)} / lb</p>
      <p>${product.description}</p>
      <p><strong>Origin:</strong> ${product.origin}</p>
      <p><strong>Storage:</strong> ${product.storageTips}</p>
      <p><strong>Cooking suggestion:</strong> ${product.cookingSuggestions}</p>
      <ul class="nutrition-facts">
        <li>Calories: ${product.nutritionalFacts.caloriesPer100g} / 100g</li>
        <li>Protein: ${product.nutritionalFacts.proteinG} g</li>
        <li>Fat: ${product.nutritionalFacts.fatG} g</li>
        <li>Sodium: ${product.nutritionalFacts.sodiumMg} mg</li>
      </ul>
      <button class="btn btn--primary" id="add-to-cart-btn">Add to cart</button>
    </div>
  `;

  qs("#add-to-cart-btn").addEventListener("click", () => addToCart(product));
}

async function renderRecipeIdeas(product) {
  const recipesSection = qs("#recipe-ideas");
  if (!recipesSection) return;

  const apiKey = import.meta.env.VITE_SPOONACULAR_API_KEY;
  if (!apiKey) {
    recipesSection.innerHTML = `<p class="recipe-ideas__placeholder">
      Add your VITE_SPOONACULAR_API_KEY to the .env file to see recipes related to ${product.cut}.
    </p>`;
    return;
  }

  showSpinner();
  try {
    const url = `https://api.spoonacular.com/recipes/complexSearch?query=${encodeURIComponent(product.cut)}&number=3&apiKey=${apiKey}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Spoonacular responded with ${response.status}`);
    const data = await response.json();

    recipesSection.innerHTML = data.results
      .map(
        (recipe) => `
        <li class="recipe-card">
          <img src="${recipe.image}" alt="${recipe.title}" loading="lazy" />
          <h4>${recipe.title}</h4>
        </li>
      `
      )
      .join("");
  } catch (error) {
    console.error(error);
    showToast("Couldn't load recipes right now", "error");
  } finally {
    hideSpinner();
  }
}

function init() {
  const id = getProductIdFromUrl();
  const product = products.find((p) => p.id === id);

  if (!product) {
    const container = qs("#product-detail");
    if (container) container.innerHTML = "<p>Product not found.</p>";
    return;
  }

  renderProductDetail(product);
  renderRecipeIdeas(product);
  updateCartBadge();
}

document.addEventListener("DOMContentLoaded", init);
