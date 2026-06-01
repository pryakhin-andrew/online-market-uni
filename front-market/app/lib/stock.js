export function getAvailableQuantity(product) {
  if (product?.quantity === undefined || product?.quantity === null) {
    return null;
  }

  const quantity = Number(product.quantity);
  if (!Number.isFinite(quantity)) return 0;

  return Math.max(0, Math.floor(quantity));
}

export function isInStock(product) {
  const quantity = getAvailableQuantity(product);
  return quantity === null || quantity > 0;
}

export function getMaxPurchasableQuantity(product, cap = 5) {
  const quantity = getAvailableQuantity(product);
  return quantity === null ? cap : Math.min(cap, quantity);
}
