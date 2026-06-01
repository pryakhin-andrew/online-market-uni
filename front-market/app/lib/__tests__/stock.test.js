import {
  getAvailableQuantity,
  getMaxPurchasableQuantity,
  isInStock,
} from "../stock";

describe("stock helpers", () => {
  test("treats zero quantity as out of stock", () => {
    expect(isInStock({ quantity: 0 })).toBe(false);
  });

  test("floors positive quantity and keeps it available", () => {
    expect(getAvailableQuantity({ quantity: 2.9 })).toBe(2);
    expect(isInStock({ quantity: 2.9 })).toBe(true);
  });

  test("caps purchasable quantity by available stock", () => {
    expect(getMaxPurchasableQuantity({ quantity: 3 })).toBe(3);
    expect(getMaxPurchasableQuantity({ quantity: 20 })).toBe(5);
  });
});
