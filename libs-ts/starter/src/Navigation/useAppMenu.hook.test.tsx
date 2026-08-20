import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// mock @libs/utilities — useAppMenu 使用 convertTreeData 和 flatten
vi.mock("@libs/utilities", () => ({
  convertTreeData: <T extends { children?: T[] }, R>(data: T[], converter: (v: T) => R): R[] =>
    data.map((node) => {
      const converted = converter(node);
      if (node.children?.length) {
        return {
          ...converted,
          children: (node.children as T[]).map((child) => {
            const cc = converter(child);
            if (child.children?.length) {
              return { ...cc, children: child.children.map(converter) };
            }
            return cc;
          }),
        } as R;
      }
      return converted;
    }),
  flatten: <T extends { children?: T[] }>(data: T[]): T[] => {
    const result: T[] = [];
    const walk = (nodes: T[]) => {
      for (const node of nodes) {
        result.push(node);
        if (node.children) walk(node.children);
      }
    };
    walk(data);
    return result;
  },
}));

// mock @libs/ui — useAppMenu 仅使用 MenuProps 类型（无运行时依赖）
vi.mock("@libs/ui", () => ({}));

import type { MenuTreeData } from "../menu";
import { useAppMenu } from "./useAppMenu";

describe("useAppMenu (hook)", () => {
  const data: MenuTreeData[] = [
    {
      code: "group",
      title: "Group",
      children: [
        { code: "page-a", title: "Page A" },
        { code: "page-b", title: "Page B" },
      ],
    },
    { code: "standalone", title: "Standalone" },
  ];

  const codePathMap = new Map([
    ["page-a", "/a"],
    ["page-b", "/b"],
    ["standalone", "/standalone"],
  ]);

  const navigate = vi.fn();

  beforeEach(() => {
    navigate.mockClear();
  });

  it("returns headerMenu with top-level items in desktop mode", () => {
    const { result } = renderHook(() => useAppMenu({ isMobile: false, navigate, data, codePathMap, selectedKey: "page-a" }));
    expect(result.current.headerMenu).toHaveLength(2); // group + standalone
    expect(result.current.openKeys).toEqual(["group"]); // page-a 的 parent
  });

  it("returns full tree as headerMenu in mobile mode", () => {
    const { result } = renderHook(() => useAppMenu({ isMobile: true, navigate, data, codePathMap, selectedKey: "page-a" }));
    // mobile mode: headerMenu = full tree (with children)
    expect(result.current.headerMenu[0].children).toHaveLength(2);
  });

  it("navigates to direct path when clicking a routable item", () => {
    const { result } = renderHook(() => useAppMenu({ isMobile: false, navigate, data, codePathMap }));

    act(() => {
      result.current.onMenuItemClick({ key: "page-a", keyPath: ["page-a"] } as any);
    });

    expect(navigate).toHaveBeenCalledWith({ to: "/a" });
  });

  it("navigates to fallback path when clicking a group", () => {
    const { result } = renderHook(() => useAppMenu({ isMobile: false, navigate, data, codePathMap }));

    act(() => {
      result.current.onMenuItemClick({ key: "group", keyPath: ["group"] } as any);
    });

    // group 本身无路由，fallback 到第一个有路由的子节点 (page-a)
    expect(navigate).toHaveBeenCalledWith({ to: "/a" });
  });

  it("does not navigate when clicking unknown key", () => {
    const { result } = renderHook(() => useAppMenu({ isMobile: false, navigate, data, codePathMap }));

    act(() => {
      result.current.onMenuItemClick({ key: "unknown", keyPath: ["unknown"] } as any);
    });

    expect(navigate).not.toHaveBeenCalled();
  });

  it("resolves currentMenu from selectedKey", () => {
    const { result } = renderHook(() => useAppMenu({ isMobile: false, navigate, data, codePathMap, selectedKey: "page-a" }));
    expect(result.current.currentMenu?.code).toBe("page-a");
  });

  it("returns siderMenu for the active group in desktop mode", () => {
    const { result } = renderHook(() => useAppMenu({ isMobile: false, navigate, data, codePathMap, selectedKey: "page-a" }));
    // selectedKey=page-a → openKeys=["group"] → siderMenu = group's children
    expect(result.current.siderMenu).toHaveLength(2);
  });

  it("returns empty siderMenu in mobile mode", () => {
    const { result } = renderHook(() => useAppMenu({ isMobile: true, navigate, data, codePathMap, selectedKey: "page-a" }));
    expect(result.current.siderMenu).toEqual([]);
  });
});
