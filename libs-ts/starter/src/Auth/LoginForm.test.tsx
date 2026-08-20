import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@libs/ui", () => ({
  Alert: ({ title, type }: any) => (
    <div role="alert" data-type={type}>
      {title}
    </div>
  ),
  Button: ({ children, onClick, htmlType, loading }: any) => (
    <button type={htmlType ?? "button"} onClick={onClick} disabled={loading}>
      {children}
    </button>
  ),
  Form: Object.assign(
    ({ children, onFinish }: any) => {
      return (
        <form
          data-testid="mock-form"
          onSubmit={(e) => {
            e.preventDefault();
            onFinish?.({ username: "user", password: "pass" });
          }}
        >
          {children}
        </form>
      );
    },
    {
      Item: ({ children }: any) => <div>{children}</div>,
    },
  ),
  FormItemText: ({ label, name }: any) => (
    <div data-testid={`form-item-${name}`} data-label={label}>
      <input name={name} />
    </div>
  ),
  FormItemPassword: ({ label, name }: any) => (
    <div data-testid={`form-item-${name}`} data-label={label}>
      <input name={name} type="password" />
    </div>
  ),
}));

import { LoginForm } from "./LoginForm";

describe("LoginForm", () => {
  it("renders username and password fields with default labels", () => {
    render(<LoginForm onLogin={vi.fn()} />);
    expect(screen.getByTestId("form-item-username")).toHaveAttribute("data-label", "starter:auth.login.username");
    expect(screen.getByTestId("form-item-password")).toHaveAttribute("data-label", "starter:auth.login.password");
  });

  it("renders custom labels", () => {
    render(<LoginForm onLogin={vi.fn()} labels={{ username: "User", password: "Pass", submit: "Sign In" }} />);
    expect(screen.getByTestId("form-item-username")).toHaveAttribute("data-label", "User");
    expect(screen.getByTestId("form-item-password")).toHaveAttribute("data-label", "Pass");
    expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();
  });

  it("shows error when onLogin returns false", async () => {
    const onLogin = vi.fn().mockResolvedValue(false);
    render(<LoginForm onLogin={onLogin} />);

    fireEvent.submit(screen.getByTestId("mock-form"));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("starter:auth.login.errorInvalid");
    });
  });

  it("shows network error when onLogin throws", async () => {
    const onLogin = vi.fn().mockRejectedValue(new Error("network"));
    render(<LoginForm onLogin={onLogin} />);

    fireEvent.submit(screen.getByTestId("mock-form"));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("starter:auth.login.errorNetwork");
    });
  });

  it("shows no error when onLogin returns true", async () => {
    const onLogin = vi.fn().mockResolvedValue(true);
    render(<LoginForm onLogin={onLogin} />);

    fireEvent.submit(screen.getByTestId("mock-form"));

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith({ username: "user", password: "pass" });
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
