import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@libs/ui", () => ({
  Flex: ({ children }: any) => <div data-testid="mock-flex">{children}</div>,
  Layout: Object.assign(({ children }: any) => <div data-testid="mock-layout">{children}</div>, {
    Sider: ({ children, width, style }: any) => (
      <div data-testid="mock-sider" style={style} data-width={width}>
        {children}
      </div>
    ),
  }),
  Menu: ({ items, onClick, selectedKeys, mode }: any) => (
    <ul data-testid="mock-menu" data-mode={mode} data-selected={selectedKeys?.join(",")}>
      {items?.map((item: any) => (
        <li key={item.key} data-testid={`menu-item-${item.key}`} onClick={() => onClick?.({ key: item.key, keyPath: [item.key] })}>
          {item.label}
        </li>
      ))}
    </ul>
  ),
  theme: {
    useToken: () => ({ token: { colorBorderSecondary: "#f0f0f0" } }),
  },
}));

vi.mock("./Navigation/MenusContext", () => ({
  useMenus: () => null,
}));

import { AppSider } from "./AppSider";

describe("AppSider", () => {
  const menuItems = [
    { code: "item-1", title: "Item 1" },
    { code: "item-2", title: "Item 2" },
  ];
  const onMenuItemClick = vi.fn();

  it("renders menu items", () => {
    render(<AppSider menuItems={menuItems} openKeys={[]} onMenuItemClick={onMenuItemClick} />);
    expect(screen.getByTestId("menu-item-item-1")).toHaveTextContent("Item 1");
    expect(screen.getByTestId("menu-item-item-2")).toHaveTextContent("Item 2");
  });

  it("passes selectedKey to menu selectedKeys", () => {
    render(<AppSider menuItems={menuItems} selectedKey="item-1" openKeys={[]} onMenuItemClick={onMenuItemClick} />);
    const menu = screen.getByTestId("mock-menu");
    expect(menu).toHaveAttribute("data-selected", "item-1");
  });

  it("calls onMenuItemClick when a menu item is clicked", () => {
    render(<AppSider menuItems={menuItems} openKeys={[]} onMenuItemClick={onMenuItemClick} />);
    fireEvent.click(screen.getByTestId("menu-item-item-1"));
    expect(onMenuItemClick).toHaveBeenCalledWith({ key: "item-1", keyPath: ["item-1"] });
  });
});
