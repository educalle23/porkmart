// ui.js — shared UI utilities used across views: loading spinner,
// toast notifications, and small animation/render helpers.

export function showSpinner() {
  let spinner = document.querySelector(".spinner-overlay");
  if (!spinner) {
    spinner = document.createElement("div");
    spinner.className = "spinner-overlay";
    spinner.innerHTML = `<div class="spinner" aria-label="Loading"></div>`;
    document.body.appendChild(spinner);
  }
  spinner.classList.add("is-visible");
}

export function hideSpinner() {
  const spinner = document.querySelector(".spinner-overlay");
  if (spinner) spinner.classList.remove("is-visible");
}

export function showToast(message, type = "info", duration = 3000) {
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  // Wait for the next frame so the entry transition actually triggers.
  requestAnimationFrame(() => toast.classList.add("toast--visible"));

  setTimeout(() => {
    toast.classList.remove("toast--visible");
    toast.addEventListener("transitionend", () => toast.remove(), { once: true });
  }, duration);
}

export function animateCartBadge(badgeEl) {
  badgeEl.classList.remove("badge-bump");
  // Restart the animation even if it fires several times in a row.
  void badgeEl.offsetWidth;
  badgeEl.classList.add("badge-bump");
}

export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

export function renderListWithTemplate(templateFn, parentElement, list, position = "afterbegin", clear = true) {
  if (clear) parentElement.innerHTML = "";
  const htmlStrings = list.map(templateFn);
  parentElement.insertAdjacentHTML(position, htmlStrings.join(""));
}
