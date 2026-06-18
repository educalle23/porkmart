// checkout.js — drives the step-by-step checkout flow (cart review,
// address, confirmation) and temporarily stores the address in
// sessionStorage. The address step only asks for street + city; Google's
// Geocoder turns that into coordinates behind the scenes.

import { getCart, getCartTotal, clearCart, updateCartBadge } from "./cart.js";
import { qs, showToast, renderListWithTemplate } from "./ui.js";
import { geocodeAddress, isAddressInDeliveryZone, initDeliveryMap } from "./maps.js";

const ADDRESS_KEY = "porkmart-checkout-address";
let currentStep = 1;
let mapInitialized = false;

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

  if (step === 2 && !mapInitialized) {
    initDeliveryMap();
    mapInitialized = true;
  }
}

async function handleAddressSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const submitButton = form.querySelector("button[type=submit]");

  const street = form.street.value;
  const city = form.city.value;
  const fullAddress = `${street}, ${city}`;

  submitButton.disabled = true;
  submitButton.textContent = "Checking address...";

  try {
    const location = await geocodeAddress(fullAddress);

    if (!location) {
      showToast(
        "We couldn't find that address, please double-check it",
        "error",
      );
      return;
    }

    const inZone = isAddressInDeliveryZone(location.lat, location.lng);
    if (!inZone) {
      showToast("That address is outside our delivery zone", "error");
      return;
    }

    sessionStorage.setItem(
      ADDRESS_KEY,
      JSON.stringify({ street, city, ...location }),
    );
    goToStep(3);
  } catch (error) {
    console.error("Checkout address error:", error);
    showToast("Something went wrong checking your address", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Check delivery zone";
  }
}

function handleConfirmOrder() {
  const address = JSON.parse(sessionStorage.getItem(ADDRESS_KEY) || "{}");
  const summary = qs("#order-confirmation");
  if (summary) {
    summary.innerHTML = `
      <p>Order confirmed for a total of $${getCartTotal().toFixed(2)}.</p>
      <p>It will be delivered to: ${address.formattedAddress ?? `${address.street ?? ""}, ${address.city ?? ""}`}.</p>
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
