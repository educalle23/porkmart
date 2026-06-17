// cart.js — manages cart state (add, remove, update quantities),
// persisting everything to localStorage. Reused from any view that
// needs to read or modify the cart.

import { animateCartBadge, qs, showToast, renderListWithTemplate } from "./ui.js";

const CART_KEY = "porkmart-cart";

export function getCart() {
  const data = localStorage.getItem(CART_KEY);
  return data ? JSON.parse(data) : [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

export function addToCart(product, quantity = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      pricePerLb: product.pricePerLb,
      image: product.image,
      quantity,
      addedAt: new Date().toISOString(),
    });
  }

  saveCart(cart);
  showToast(`${product.name} added to cart`, "success");
}

export function updateQuantity(productId, quantity) {
  let cart = getCart();
  if (quantity <= 0) {
    cart = cart.filter((item) => item.id !== productId);
  } else {
    const item = cart.find((i) => i.id === productId);
    if (item) item.quantity = quantity;
  }
  saveCart(cart);
}

export function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
}

export function clearCart() {
  saveCart([]);
}

export function getCartTotal() {
  return getCart().reduce((total, item) => total + item.pricePerLb * item.quantity, 0);
}

export function getCartItemCount() {
  return getCart().reduce((count, item) => count + item.quantity, 0);
}

export function updateCartBadge() {
  const badge = qs(".cart-badge");
  if (!badge) return;
  const count = getCartItemCount();
  badge.textContent = count;
  badge.hidden = count === 0;
  animateCartBadge(badge);
}

function cartLineTemplate(item) {
  return `
    <li class="cart-item" data-id="${item.id}">
      <img src="${item.image}" alt="${item.name}" />
      <span>${item.name}</span>
      <input type="number" min="0" value="${item.quantity}" data-qty-input="${item.id}" />
      <span>$${(item.pricePerLb * item.quantity).toFixed(2)}</span>
      <button data-remove="${item.id}" aria-label="Remove ${item.name}">✕</button>
    </li>
  `;
}

function renderCartPage() {
  const list = qs("#cart-list");
  const totalEl = qs("#cart-total");
  if (!list) return; // We're not on cart/index.html

  renderListWithTemplate(cartLineTemplate, list, getCart());
  if (totalEl) totalEl.textContent = `$${getCartTotal().toFixed(2)}`;

  list.addEventListener("change", (event) => {
    const input = event.target.closest("[data-qty-input]");
    if (!input) return;
    updateQuantity(input.dataset.qtyInput, Number(input.value));
    renderCartPage();
  });

  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    removeFromCart(button.dataset.remove);
    renderCartPage();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  renderCartPage();
});
