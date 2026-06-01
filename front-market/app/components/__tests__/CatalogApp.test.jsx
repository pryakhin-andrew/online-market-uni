import { render, screen } from "@testing-library/react";
import CatalogApp from "../CatalogApp";

describe("CatalogApp", () => {
  test("renders product data with tags and details", () => {
    render(
      <CatalogApp
        product={[
          {
            id: "p1",
            name: "iPhone 15",
            img: "https://example.com/iphone.png",
            option: ["128 GB"],
            color: "Black",
            price: 550000,
            averageRating: 4.5,
            tags: [{ id: "t1", name: "flagship" }],
          },
        ]}
      />
    );

    expect(screen.getByText("iPhone 15")).toBeInTheDocument();
    expect(screen.getByText("128 GB")).toBeInTheDocument();
    expect(screen.getByText("Black")).toBeInTheDocument();
    expect(screen.getByText("flagship")).toBeInTheDocument();
  });
});
