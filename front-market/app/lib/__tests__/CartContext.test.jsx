import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CartProvider, useCart } from "../CartContext";

jest.mock("../api", () => ({
  ordersApi: { create: jest.fn() },
}));

const stockedProduct = {
  id: "p1",
  name: "Phone",
  price: 1000,
  quantity: 3,
};

function CartHarness() {
  const { cartItems, addToCart, updateQuantity } = useCart();
  const item = cartItems[0];

  return (
    <div>
      <span data-testid="count">{cartItems.length}</span>
      <span data-testid="qty">{item?.quantity || 0}</span>
      <button onClick={() => addToCart(stockedProduct, 5)}>add stocked</button>
      <button onClick={() => addToCart({ ...stockedProduct, id: "p0", quantity: 0 })}>
        add empty
      </button>
      <button onClick={() => item && updateQuantity(item.id, 4)}>set four</button>
      <button onClick={() => item && updateQuantity(item.id, 2)}>set two</button>
    </div>
  );
}

function renderCart() {
  return render(
    <CartProvider>
      <CartHarness />
    </CartProvider>
  );
}

describe("CartContext", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("does not add a product with zero stock", async () => {
    renderCart();
    fireEvent.click(screen.getByText("add empty"));
    await waitFor(() => expect(screen.getByTestId("count")).toHaveTextContent("0"));
  });

  test("caps initial quantity by available stock", async () => {
    renderCart();
    fireEvent.click(screen.getByText("add stocked"));
    await waitFor(() => expect(screen.getByTestId("qty")).toHaveTextContent("3"));
  });

  test("does not update quantity above stock", async () => {
    renderCart();
    fireEvent.click(screen.getByText("add stocked"));
    await waitFor(() => expect(screen.getByTestId("qty")).toHaveTextContent("3"));
    fireEvent.click(screen.getByText("set four"));
    expect(screen.getByTestId("qty")).toHaveTextContent("3");
  });

  test("updates quantity within available stock", async () => {
    renderCart();
    fireEvent.click(screen.getByText("add stocked"));
    await waitFor(() => expect(screen.getByTestId("qty")).toHaveTextContent("3"));
    fireEvent.click(screen.getByText("set two"));
    expect(screen.getByTestId("qty")).toHaveTextContent("2");
  });
});
