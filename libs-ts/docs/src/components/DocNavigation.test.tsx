import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { NavNode } from "../docs/types";
import { DocNavigation } from "./DocNavigation";

describe("DocNavigation", () => {
  it("navigates when clicking a category title that has a page", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const navTree: NavNode[] = [
      {
        children: [
          {
            docId: "guide/details",
            key: "guide/details",
            label: "Details",
            order: 1,
            type: "doc",
          },
        ],
        docId: "guide/index",
        key: "guide",
        label: "Guide",
        order: 1,
        type: "category",
      },
    ];

    render(<DocNavigation navTree={navTree} onSelect={onSelect} />);

    await user.click(screen.getByText("Guide"));

    expect(onSelect).toHaveBeenCalledWith("guide/index");
    expect(screen.getByText("Details")).toBeInTheDocument();
  });

  it("toggles expansion without navigating when clicking the submenu arrow area", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const navTree: NavNode[] = [
      {
        children: [
          {
            docId: "guide/details",
            key: "guide/details",
            label: "Details",
            order: 1,
            type: "doc",
          },
        ],
        docId: "guide/index",
        key: "guide",
        label: "Guide",
        order: 1,
        type: "category",
      },
    ];

    const { container } = render(<DocNavigation navTree={navTree} onSelect={onSelect} />);
    const categoryMenuItem = screen.getByText("Guide").closest(".ant-menu-submenu");
    const arrow = container.querySelector(".ant-menu-submenu-arrow");

    expect(categoryMenuItem).toHaveClass("ant-menu-submenu-open");
    expect(arrow).toBeInTheDocument();

    await user.click(arrow as Element);

    expect(onSelect).not.toHaveBeenCalled();
    expect(categoryMenuItem).not.toHaveClass("ant-menu-submenu-open");
  });

  it("toggles expansion when clicking a category title without a page", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const navTree: NavNode[] = [
      {
        children: [
          {
            docId: "guide/details",
            key: "guide/details",
            label: "Details",
            order: 1,
            type: "doc",
          },
        ],
        key: "guide",
        label: "Guide",
        order: 1,
        type: "category",
      },
    ];

    render(<DocNavigation navTree={navTree} onSelect={onSelect} />);

    expect(screen.getByText("Details")).toBeInTheDocument();

    const categoryTitle = screen.getByText("Guide");
    const categoryMenuItem = categoryTitle.closest(".ant-menu-submenu");

    expect(categoryMenuItem).toHaveClass("ant-menu-submenu-open");

    await user.click(categoryTitle);

    expect(onSelect).not.toHaveBeenCalled();
    expect(categoryMenuItem).not.toHaveClass("ant-menu-submenu-open");
  });
});
