import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LoginForm from "../LoginForm";

const mockLogin = jest.fn();

jest.mock("@/app/lib/AuthContext", () => ({
  useAuth: () => ({
    login: mockLogin,
  }),
}));

describe("LoginForm", () => {
  beforeEach(() => {
    mockLogin.mockReset();
  });

  test("shows validation errors for empty submit", () => {
    render(<LoginForm onSwitchToRegister={jest.fn()} onSuccess={jest.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Войти" }));

    expect(screen.getByText("Почта обязательна")).toBeInTheDocument();
    expect(screen.getByText("Пароль обязателен")).toBeInTheDocument();
  });

  test("calls login and success callback with valid credentials", async () => {
    const onSuccess = jest.fn();
    mockLogin.mockResolvedValue({});
    render(<LoginForm onSwitchToRegister={jest.fn()} onSuccess={onSuccess} />);

    fireEvent.change(screen.getByPlaceholderText("Введите почту"), {
      target: { value: "user@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Пароль"), {
      target: { value: "secret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Войти" }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith("user@test.com", "secret123");
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  test("shows API message when credentials are rejected", async () => {
    mockLogin.mockRejectedValue({ status: 401 });
    render(<LoginForm onSwitchToRegister={jest.fn()} onSuccess={jest.fn()} />);

    fireEvent.change(screen.getByPlaceholderText("Введите почту"), {
      target: { value: "user@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Пароль"), {
      target: { value: "wrong-pass" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Войти" }));

    expect(await screen.findByText("Неверный email или пароль")).toBeInTheDocument();
  });
});
