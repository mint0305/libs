import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppThemeContext } from "./context";
import type { AppThemeContextValue } from "./types";

const mockSetPreset = vi.fn();
const mockToggleCompact = vi.fn();

const defaultContext: AppThemeContextValue = {
  dark: false,
  compact: false,
  happyWork: false,
  preset: "default",
  setPreset: mockSetPreset,
  setCompact: vi.fn(),
  toggleCompact: mockToggleCompact,
  setHappyWork: vi.fn(),
  toggleHappyWork: vi.fn(),
};

vi.mock("@libs/ui", () => ({
  theme: { useToken: () => ({ token: { colorPrimary: "#1677ff" } }) },
  Badge: ({ color }: any) => <span data-color={color} />,
  Space: ({ children }: any) => <div data-testid="mock-space">{children}</div>,
  Dropdown: ({ children, menu }: any) => (
    <div data-testid="mock-dropdown">
      {children}
      <div data-testid="mock-dropdown-menu" data-items-count={menu?.items?.length}>
        {menu?.items?.map((item: any) => {
          if (item.type === "divider") {
            return <hr key="divider" data-testid="menu-item-divider" />;
          }

          return (
            <button key={item.key} data-testid={`menu-item-${item.key}`} onClick={item.onClick}>
              {typeof item.label === "string" ? item.label : item.key}
            </button>
          );
        })}
      </div>
    </div>
  ),
}));

vi.mock("@ant-design/icons", () => ({
  CheckOutlined: () => <span data-testid="icon-check" />,
  CompressOutlined: () => <span data-testid="icon-compress" />,
  ExpandOutlined: () => <span data-testid="icon-expand" />,
}));

import { ThemeActionsMenu } from "./ThemeActionsMenu";

const renderWithContext = (value: Partial<AppThemeContextValue> = {}) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AppThemeContext.Provider value={{ ...defaultContext, ...value }}>{children}</AppThemeContext.Provider>
  );
  return render(
    <ThemeActionsMenu>
      <span data-testid="trigger-child">Menu</span>
    </ThemeActionsMenu>,
    { wrapper },
  );
};

describe("ThemeActionsMenu", () => {
  beforeEach(() => {
    mockSetPreset.mockClear();
    mockToggleCompact.mockClear();
  });

  it("renders children inside dropdown", () => {
    renderWithContext();
    expect(screen.getByTestId("trigger-child")).toBeInTheDocument();
  });

  it("renders preset menu items for all presets", () => {
    renderWithContext();
    expect(screen.getByTestId("menu-item-preset-default")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-preset-dark")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-preset-cartoon")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-preset-mui")).toBeInTheDocument();
  });

  it("calls setPreset when a preset item is clicked", () => {
    renderWithContext();
    fireEvent.click(screen.getByTestId("menu-item-preset-cartoon"));
    expect(mockSetPreset).toHaveBeenCalledWith("cartoon");
  });

  it("renders all preset menu items", () => {
    renderWithContext({ preset: "cartoon" });
    expect(screen.getByTestId("menu-item-preset-default")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-preset-cartoon")).toBeInTheDocument();
  });

  it("renders compact and expanded menu items", () => {
    renderWithContext({ compact: false });
    expect(screen.getByTestId("menu-item-compact-true")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-compact-false")).toBeInTheDocument();
  });

  it("clicking compact item calls toggleCompact when not in compact mode", () => {
    renderWithContext({ compact: false });
    fireEvent.click(screen.getByTestId("menu-item-compact-true"));
    expect(mockToggleCompact).toHaveBeenCalledTimes(1);
  });

  it("clicking expanded item calls toggleCompact when in compact mode", () => {
    renderWithContext({ compact: true });
    fireEvent.click(screen.getByTestId("menu-item-compact-false"));
    expect(mockToggleCompact).toHaveBeenCalledTimes(1);
  });

  it("does not call toggleCompact when clicking the already-active compact option", () => {
    renderWithContext({ compact: true });
    fireEvent.click(screen.getByTestId("menu-item-compact-true"));
    expect(mockToggleCompact).not.toHaveBeenCalled();
  });

  it("does not call toggleCompact when clicking the already-active expanded option", () => {
    renderWithContext({ compact: false });
    fireEvent.click(screen.getByTestId("menu-item-compact-false"));
    expect(mockToggleCompact).not.toHaveBeenCalled();
  });

  it("renders divider before extra items", () => {
    renderWithContext();
    expect(screen.getByTestId("menu-item-divider")).toBeInTheDocument();
  });

  it("injects extraItems into the dropdown menu", () => {
    const wrapper = ({ children }: { children: ReactNode }) => <AppThemeContext.Provider value={defaultContext}>{children}</AppThemeContext.Provider>;
    render(
      <ThemeActionsMenu extraItems={[{ key: "extra", label: "Extra Item" }]}>
        <span>Menu</span>
      </ThemeActionsMenu>,
      { wrapper },
    );
    expect(screen.getByTestId("menu-item-extra")).toBeInTheDocument();
  });

  it("respects availablePresets prop", () => {
    const wrapper = ({ children }: { children: ReactNode }) => <AppThemeContext.Provider value={defaultContext}>{children}</AppThemeContext.Provider>;
    render(
      <ThemeActionsMenu availablePresets={["default", "dark"]}>
        <span>Menu</span>
      </ThemeActionsMenu>,
      { wrapper },
    );
    expect(screen.getByTestId("menu-item-preset-default")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-preset-dark")).toBeInTheDocument();
    expect(screen.queryByTestId("menu-item-preset-cartoon")).not.toBeInTheDocument();
  });
});
