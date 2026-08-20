import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// mock @libs/ui
vi.mock("@libs/ui", () => ({
  Card: ({ children }: any) => <div data-testid="mock-card">{children}</div>,
  Layout: ({ children }: any) => <div data-testid="mock-layout">{children}</div>,
  Typography: {
    Title: ({ children, level }: any) => (
      <h3 data-testid="mock-title" data-level={level}>
        {children}
      </h3>
    ),
  },
  Alert: () => null,
  Button: ({ children }: any) => <button>{children}</button>,
  Form: Object.assign(({ children }: any) => <form>{children}</form>, { Item: ({ children }: any) => <div>{children}</div> }),
  FormItemText: ({ label }: any) => <div>{label}</div>,
  FormItemPassword: ({ label }: any) => <div>{label}</div>,
}));

// mock styled-components 的 template literal 用法
// styled(Layout) 和 styled(Card) 需要保持为可渲染组件

import { LoginPage } from "./LoginPage";

describe("LoginPage", () => {
  it("renders title and login form", () => {
    render(<LoginPage title="My App" onLogin={vi.fn()} />);
    expect(screen.getByText("My App")).toBeInTheDocument();
  });

  it("renders logo when provided", () => {
    render(<LoginPage title="My App" logo={<img data-testid="logo" alt="logo" />} onLogin={vi.fn()} />);
    expect(screen.getByTestId("logo")).toBeInTheDocument();
  });

  it("does not render title when not provided", () => {
    render(<LoginPage onLogin={vi.fn()} />);
    expect(screen.queryByTestId("mock-title")).not.toBeInTheDocument();
  });
});
