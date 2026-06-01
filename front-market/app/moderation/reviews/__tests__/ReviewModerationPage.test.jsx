import { render, screen } from "@testing-library/react";
import { ReviewCard } from "../page";

describe("ReviewCard", () => {
  test("renders a safe fallback when populated product was deleted", () => {
    render(
      <ReviewCard
        review={{
          id: "review-1",
          product: null,
          user: null,
          authorName: "",
          authorEmail: "user@test.com",
          rating: 4,
          text: "Нормально",
        }}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByText("Товар удалён")).toBeInTheDocument();
    expect(screen.getAllByText("user@test.com")).toHaveLength(2);
  });
});
