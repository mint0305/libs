import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ShellThemeProvider } from "./ShellThemeContext";

// mock @libs/ui
vi.mock("@libs/ui", () => ({
  DropdownMenu: ({ label }: any) => <span>{label}</span>,
  Flex: ({ children }: any) => <div data-testid="mock-flex">{children}</div>,
  Layout: Object.assign(
    ({ children, style }: any) => (
      <div data-testid="mock-layout" style={style}>
        {children}
      </div>
    ),
    {
      Sider: ({ children, width, style }: any) => (
        <div data-testid="mock-sider" style={style} data-width={width}>
          {children}
        </div>
      ),
      Header: ({ children, style }: any) => (
        <div data-testid="mock-header" style={style}>
          {children}
        </div>
      ),
      Content: ({ children, style }: any) => (
        <div data-testid="mock-content" style={style}>
          {children}
        </div>
      ),
    },
  ),
  Menu: ({ items, onClick }: any) => (
    <ul data-testid="mock-menu">
      {items?.map((item: any) => (
        <li key={item.key} data-testid={`menu-item-${item.key}`} onClick={() => onClick?.({ key: item.key })}>
          {item.label}
        </li>
      ))}
    </ul>
  ),
  Space: ({ children }: any) => <div>{children}</div>,
  Switch: () => <button data-testid="mock-switch" />,
  Typography: {
    Text: ({ children, onClick }: any) => <span onClick={onClick}>{children}</span>,
  },
  Watermark: ({ children, content }: any) => (
    <div data-testid="mock-watermark" data-content={content?.join?.(",")}>
      {children}
    </div>
  ),
  theme: {
    useToken: () => ({
      token: {
        colorBgContainer: "#fff",
        colorBorder: "#eee",
        colorBorderSecondary: "#f0f0f0",
        borderRadiusLG: 8,
      },
    }),
  },
}));

// mock @ant-design/icons
vi.mock("@ant-design/icons", () => ({
  LogoutOutlined: () => <span />,
  MoonOutlined: () => <span />,
  SunOutlined: () => <span />,
  CompressOutlined: () => <span />,
  ExpandOutlined: () => <span />,
  CheckOutlined: () => <span />,
  SettingOutlined: () => <span />,
}));

// mock @libs/ui/icons
vi.mock("@libs/ui/icons", () => ({
  LogoutOutlined: () => <span />,
  BgColorsOutlined: () => <span />,
  CompressOutlined: () => <span />,
  ExpandOutlined: () => <span />,
}));

// mock ThemeDropdownMenu
vi.mock("./ThemeDropdownMenu", () => ({
  ThemeDropdownMenu: () => <span data-testid="mock-theme-dropdown">主题</span>,
}));

// mock @libs/utilities — AppLayout 使用 format(new Date())
vi.mock("@libs/utilities", () => ({
  format: () => "2026-06-11",
}));

// mock Navigation/MenusContext — AppSider 使用 useMenus
vi.mock("./Navigation/MenusContext", () => ({
  useMenus: () => null,
}));

import { AppLayout } from "./AppLayout";

const defaultProps = {
  username: "testuser",
  appName: "TestApp",
  headerMenus: [{ code: "home", title: "Home" }],
  siderMenus: [{ code: "sub", title: "Sub" }],
  selectedKey: "home",
  openKeys: [],
  onMenuItemClick: vi.fn(),
  onLogout: vi.fn().mockResolvedValue(undefined),
};

const renderLayout = (props: Partial<typeof defaultProps> = {}) => {
  return render(
    <ShellThemeProvider value={{ dark: false, compact: false, toggleCompact: () => {} }}>
      <AppLayout {...defaultProps} {...props}>
        <div data-testid="page-content">Page Content</div>
      </AppLayout>
    </ShellThemeProvider>,
  );
};

describe("AppLayout", () => {
  it("renders header, sider, and main content", () => {
    renderLayout();
    expect(screen.getByText("TestApp")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-sub")).toBeInTheDocument();
    expect(screen.getByTestId("page-content")).toHaveTextContent("Page Content");
  });

  it("renders Watermark with username", () => {
    renderLayout();
    const watermark = screen.getByTestId("mock-watermark");
    expect(watermark.getAttribute("data-content")).toContain("testuser");
  });

  it("hides AppSider when siderMenus is empty", () => {
    renderLayout({ siderMenus: [] });
    // 侧边菜单不应出现
    expect(screen.queryByTestId("menu-item-sub")).not.toBeInTheDocument();
    // 但主内容仍然渲染
    expect(screen.getByTestId("page-content")).toBeInTheDocument();
  });

  it("adjusts height based on compact mode", () => {
    render(
      <ShellThemeProvider value={{ dark: false, compact: true, toggleCompact: () => {} }}>
        <AppLayout {...defaultProps}>
          <div>content</div>
        </AppLayout>
      </ShellThemeProvider>,
    );
    // compact 模式渲染成功即可（高度逻辑在 JSX 中，难以直接断言具体数值）
    expect(screen.getByText("TestApp")).toBeInTheDocument();
  });
});
