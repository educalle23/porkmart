// checkout.js — drives the step-by-step checkout flow (cart review,
// address, confirmation) and temporarily stores the address in
// sessionStorage.

import { getCart, getCartTotal, clearCart, updateCartBadge } from "./cart.js";
import { qs, showToast, renderListWithTemplate } from "./ui.js";
import { checkAddressInZone } from "./maps.js";

const ADDRESS_KEY = "porkmart-checkout-address";
let currentStep = 1;

function cartReviewTemplate(item) {
  return `
    <li class="checkout-item">
      <span>${item.name} x${item.quantity}</span>
      <span>$${(item.pricePerLb * item.quantity).toFixed(2)}</span>
    </li>
  `;
}

function renderCartReview() {
  const list = qs("#checkout-cart-list");
  const totalEl = qs("#checkout-total");
  if (!list) return;

  const cart = getCart();
  renderListWithTemplate(cartReviewTemplate, list, cart);
  if (totalEl) totalEl.textContent = `$${getCartTotal().toFixed(2)}`;
}

function goToStep(step) {
  document.querySelectorAll(".checkout-step").forEach((section) => {
    section.hidden = Number(section.dataset.step) !== step;
  });
  currentStep = step;
}

function handleAddressSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const address = {
    street: form.street.value,
    city: form.city.value,
    lat: Number(form.lat.value),
    lng: Number(form.lng.value),
  };

  const inZone = checkAddressInZone(address.lat, address.lng);
  if (!inZone) {
    showToast("That address is outside our delivery zone", "error");
    return;
  }

  sessionStorage.setItem(ADDRESS_KEY, JSON.stringify(address));
  goToStep(3);
}

function handleConfirmOrder() {
  const address = JSON.parse(sessionStorage.getItem(ADDRESS_KEY) || "{}");
  const summary = qs("#order-confirmation");
  if (summary) {
    summary.innerHTML = `
      <p>Order confirmed for a total of $${getCartTotal().toFixed(2)}.</p>
      <p>It will be delivered to: ${address.street ?? ""}, ${address.city ?? ""}.</p>
    `;
  }
  clearCart();
  sessionStorage.removeItem(ADDRESS_KEY);
  goToStep(4);
}

function init() {
  renderCartReview();
  updateCartBadge();
  goToStep(1);

  qs("#to-address-step")?.addEventListener("click", () => goToStep(2));
  qs("#address-form")?.addEventListener("submit", handleAddressSubmit);
  qs("#confirm-order-btn")?.addEventListener("click", handleConfirmOrder);
}

document.addEventListener("DOMContentLoaded", init);
