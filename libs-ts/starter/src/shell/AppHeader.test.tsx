import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ShellThemeProvider } from "./ShellThemeContext";

// mock @libs/ui
vi.mock("@libs/ui", () => ({
  DropdownMenu: ({ label }: any) => <span data-testid="mock-dropdownmenu">{label}</span>,
  Flex: ({ children, onClick }: any) => (
    <div data-testid="mock-flex" onClick={onClick}>
      {children}
    </div>
  ),
  Menu: ({ items, onClick, selectedKeys, mode }: any) => (
    <ul data-testid="mock-menu" data-mode={mode} data-selected={selectedKeys?.join(",")}>
      {items?.map((item: any) => (
        <li key={item.key} data-testid={`menu-item-${item.key}`} onClick={() => onClick?.({ key: item.key, keyPath: [item.key] })}>
          {item.label}
        </li>
      ))}
    </ul>
  ),
  Space: ({ children }: any) => <div data-testid="mock-space">{children}</div>,
  Switch: () => <button data-testid="mock-switch" />,
  Typography: {
    Text: ({ children, onClick }: any) => (
      <span data-testid="mock-typography-text" onClick={onClick}>
        {children}
      </span>
    ),
  },
  theme: {
    useToken: () => ({ token: { colorBgContainer: "#fff", colorBorder: "#eee" } }),
  },
}));

// mock @libs/ui/icons
vi.mock("@libs/ui/icons", () => ({
  LogoutOutlined: () => <span data-testid="icon-logout" />,
  BgColorsOutlined: () => <span data-testid="icon-bg-colors" />,
  CompressOutlined: () => <span data-testid="icon-compress" />,
  ExpandOutlined: () => <span data-testid="icon-expand" />,
}));

// mock theme context
vi.mock("../theme/context", () => ({
  useAppTheme: () => ({
    preset: "default",
    setPreset: vi.fn(),
    compact: false,
    toggleCompact: vi.fn(),
  }),
}));

// mock theme types
vi.mock("../theme/types", () => ({
  PRESET_META: { default: { label: "默认" }, dark: { label: "深色" } },
}));

// mock ThemeDropdownMenu
vi.mock("./ThemeDropdownMenu", () => ({
  ThemeDropdownMenu: () => <span data-testid="mock-theme-dropdown">主题</span>,
}));

import { AppHeader, type AppHeaderProps } from "./AppHeader";

const defaultProps = {
  menuItems: [
    { code: "home", title: "Home" },
    { code: "settings", title: "Settings" },
  ],
  selectedKey: "home",
  openKeys: [],
  onMenuItemClick: vi.fn(),
  username: "testuser",
  appName: "TestApp",
  onLogout: vi.fn().mockResolvedValue(undefined),
};

const renderHeader = (props: Partial<AppHeaderProps> = {}) => {
  return render(
    <ShellThemeProvider value={{ dark: false, compact: false, toggleCompact: () => {} }}>
      <AppHeader {...defaultProps} {...props} />
    </ShellThemeProvider>,
  );
};

describe("AppHeader", () => {
  it("renders app name", () => {
    renderHeader();
    expect(screen.getByText("TestApp")).toBeInTheDocument();
  });

  it("renders menu items", () => {
    renderHeader();
    expect(screen.getByTestId("menu-item-home")).toHaveTextContent("Home");
    expect(screen.getByTestId("menu-item-settings")).toHaveTextContent("Settings");
  });

  it("renders username", () => {
    renderHeader();
    expect(screen.getByText("testuser")).toBeInTheDocument();
  });

  it("calls onLogoClick when app name is clicked", () => {
    const onLogoClick = vi.fn();
    renderHeader({ onLogoClick });
    fireEvent.click(screen.getByText("TestApp"));
    expect(onLogoClick).toHaveBeenCalledTimes(1);
  });

  it("renders headerActions when provided", () => {
    renderHeader({ headerActions: <span data-testid="custom-action">Action</span> });
    expect(screen.getByTestId("custom-action")).toBeInTheDocument();
  });
});
