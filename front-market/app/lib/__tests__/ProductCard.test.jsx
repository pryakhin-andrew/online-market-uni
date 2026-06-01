import { fireEvent, render, screen } from "@testing-library/react";
import { ProductCard } from "../designSystem";

const product = {
  id: "p1",
  name: "Phone",
  price: 1000,
  img: "https://example.com/phone.png",
  quantity: 2,
};

describe("ProductCard stock state", () => {
  test("shows concrete available quantity", () => {
    render(<ProductCard product={product} />);

    expect(screen.getByText("В наличии 2 шт.")).toBeInTheDocument();
  });

  test("marks zero-stock product and disables add action", () => {
    const onAdd = jest.fn();
    render(<ProductCard product={{ ...product, quantity: 0 }} onAdd={onAdd} />);

    expect(screen.getByText("Нет в наличии")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Нет в наличии" }));
    expect(onAdd).not.toHaveBeenCalled();
  });

  test("keeps legacy product without quantity available", () => {
    render(<ProductCard product={{ ...product, quantity: undefined }} />);

    expect(screen.getByText("В наличии")).toBeInTheDocument();
  });
});
