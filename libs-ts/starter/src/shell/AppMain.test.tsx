import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@libs/ui", () => ({
  Flex: ({ children }: any) => <div data-testid="mock-flex">{children}</div>,
}));

import { AppMain } from "./AppMain";

describe("AppMain", () => {
  it("renders children inside Flex", () => {
    render(
      <AppMain>
        <span data-testid="content">page content</span>
      </AppMain>,
    );
    expect(screen.getByTestId("mock-flex")).toBeInTheDocument();
    expect(screen.getByTestId("content")).toHaveTextContent("page content");
  });
});
