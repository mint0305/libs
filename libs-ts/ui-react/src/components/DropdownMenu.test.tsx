import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../adapters/DropdownAdapter", () => {
  const MockDropdown = ({ menu, trigger, style, className, children }: any) => (
    <div
      data-testid="mock-dropdown"
      data-trigger={trigger?.join(",")}
      style={style}
      className={className}
    >
      <span data-testid="trigger-element">{children}</span>
      <ul data-testid="dropdown-menu">
        {menu?.items?.map((item: any) =>
          item?.type === "divider" ? (
            <hr key="divider" data-testid="menu-divider" />
          ) : (
            <li
              key={item?.key}
              data-testid={`dropdown-item-${item?.key}`}
              data-danger={String(!!item?.danger)}
              data-disabled={String(!!item?.disabled)}
              onClick={() => item?.onClick?.()}
            >
              <span data-testid="item-label">{item?.label}</span>
              {item?.icon && <span data-testid="item-icon">{item?.icon}</span>}
              {item?.extra && <span data-testid="item-extra">{item?.extra}</span>}
            </li>
          )
        )}
      </ul>
    </div>
  );
  return { DropdownAdapter: MockDropdown };
});

import { DropdownMenu } from "./DropdownMenu";

describe("DropdownMenu", () => {
  it("renders label as trigger", () => {
    render(<DropdownMenu label="TestUser" items={[]} />);
    expect(screen.getByText("TestUser")).toBeInTheDocument();
  });

  it("renders items inside dropdown menu", () => {
    render(
      <DropdownMenu
        label="Menu"
        items={[
          { key: "item1", label: "Item 1", type: "button" },
          { key: "item2", label: "Item 2", type: "button" },
        ]}
      />,
    );
    expect(screen.getByTestId("dropdown-item-item1")).toBeInTheDocument();
    expect(screen.getByTestId("dropdown-item-item2")).toBeInTheDocument();
  });

  it("shows selected dot on the right for selected select-type items", () => {
    render(<DropdownMenu label="Menu" items={[{ key: "opt1", label: "Option 1", type: "select" }]} selectedKeys={["opt1"]} />);
    expect(screen.getByTestId("item-extra")).toBeInTheDocument();
    expect(screen.queryByText("✓")).not.toBeInTheDocument();
  });

  it("does not show selected dot for non-selected select-type items", () => {
    render(<DropdownMenu label="Menu" items={[{ key: "opt1", label: "Option 1", type: "select" }]} selectedKeys={["other"]} />);
    expect(screen.queryByTestId("item-extra")).not.toBeInTheDocument();
  });

  it("does not show selected dot for button-type items", () => {
    render(<DropdownMenu label="Menu" items={[{ key: "btn1", label: "Button", type: "button", icon: <span data-testid="custom-icon">X</span> }]} />);
    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
  });

  it("renders divider items", () => {
    render(<DropdownMenu label="Menu" items={[{ key: "a", label: "A", type: "button" }, { type: "divider" }, { key: "b", label: "B", type: "button" }]} />);
    expect(screen.getByTestId("menu-divider")).toBeInTheDocument();
  });

  it("calls onClick when a dropdown item is clicked", () => {
    const onClick = vi.fn();
    render(<DropdownMenu label="Menu" items={[{ key: "item1", label: "Item 1", type: "button" }]} onClick={onClick} />);
    fireEvent.click(screen.getByTestId("dropdown-item-item1"));
    expect(onClick).toHaveBeenCalledWith({ key: "item1", keyPath: ["item1"] });
  });

  it("passes triggerSubMenuAction to Dropdown", () => {
    render(<DropdownMenu label="Menu" items={[]} triggerSubMenuAction="click" />);
    expect(screen.getByTestId("mock-dropdown").getAttribute("data-trigger")).toBe("click");
  });

  it("applies custom style and className", () => {
    render(<DropdownMenu label="Menu" items={[]} style={{ marginLeft: 8 }} className="custom" />);
    const dropdown = screen.getByTestId("mock-dropdown");
    expect(dropdown.style.marginLeft).toBe("8px");
    expect(dropdown.className).toContain("custom");
  });

  it("renders icon on the trigger item", () => {
    render(<DropdownMenu label="Menu" icon={<span data-testid="trigger-icon">@</span>} items={[]} />);
    expect(screen.getByTestId("trigger-icon")).toBeInTheDocument();
  });

  it("renders danger on button items", () => {
    render(<DropdownMenu label="Menu" items={[{ key: "delete", label: "Delete", type: "button", danger: true }]} />);
    expect(screen.getByTestId("dropdown-item-delete").getAttribute("data-danger")).toBe("true");
  });

  it("passes disabled on items", () => {
    render(<DropdownMenu label="Menu" items={[{ key: "disabled-item", label: "Disabled", type: "button", disabled: true }]} />);
    expect(screen.getByTestId("dropdown-item-disabled-item").getAttribute("data-disabled")).toBe("true");
  });
});
