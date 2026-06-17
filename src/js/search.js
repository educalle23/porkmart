// search.js — search and filter logic reused by catalog.js.
// Always operates on a copy of the original products array.

export function filterProducts(products, { query = "", category = "all", maxPrice = Infinity, onlyInStock = false } = {}) {
  const normalizedQuery = query.trim().toLowerCase();

  return products.filter((product) => {
    const matchesQuery = !normalizedQuery || product.name.toLowerCase().includes(normalizedQuery);
    const matchesCategory = category === "all" || product.category === category;
    const matchesPrice = product.pricePerLb <= maxPrice;
    const matchesStock = !onlyInStock || product.inStock;

    return matchesQuery && matchesCategory && matchesPrice && matchesStock;
  });
}

export function getUniqueCategories(products) {
  return [...new Set(products.map((p) => p.category))];
}
