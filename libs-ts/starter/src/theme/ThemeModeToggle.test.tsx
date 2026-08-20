import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppThemeContext } from "./context";
import type { AppThemeContextValue } from "./types";

const mockToggleCompact = vi.fn();

const defaultContext: AppThemeContextValue = {
  dark: false,
  compact: false,
  happyWork: false,
  preset: "default",
  setPreset: vi.fn(),
  setCompact: vi.fn(),
  toggleCompact: mockToggleCompact,
  setHappyWork: vi.fn(),
  toggleHappyWork: vi.fn(),
};

vi.mock("@libs/ui", () => ({
  Button: Object.assign(
    ({ children, onClick, "aria-label": ariaLabel, icon }: any) => (
      <button onClick={onClick} aria-label={ariaLabel}>
        {icon}
        {children}
      </button>
    ),
    { Group: ({ children }: any) => <div data-testid="button-group">{children}</div> },
  ),
  Tooltip: ({ children }: any) => <>{children}</>,
}));

vi.mock("@ant-design/icons", () => ({
  CompressOutlined: () => <span data-testid="icon-compress" />,
  ExpandOutlined: () => <span data-testid="icon-expand" />,
}));

import { ThemeModeToggle } from "./ThemeModeToggle";

const renderWithContext = (value: Partial<AppThemeContextValue> = {}) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AppThemeContext.Provider value={{ ...defaultContext, ...value }}>{children}</AppThemeContext.Provider>
  );
  return render(<ThemeModeToggle />, { wrapper });
};

describe("ThemeModeToggle", () => {
  beforeEach(() => {
    mockToggleCompact.mockClear();
  });

  it("renders compact toggle button", () => {
    renderWithContext();
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(1);
  });

  it("calls toggleCompact when button is clicked", () => {
    renderWithContext();
    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(mockToggleCompact).toHaveBeenCalledTimes(1);
  });
});
