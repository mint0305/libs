import { describe, expect, it } from "vitest";
import type { MenuTreeData } from "../menu";
import type { AppMenuNode } from "./types";
import { buildParentCodeMap, filterRoutableMenuTree, resolveCurrentMenu, resolveDefaultNavigationCode, resolveOpenKeys } from "./useAppMenu";

// ─── buildParentCodeMap ─────────────────────────────────────────────────────

describe("buildParentCodeMap", () => {
  it("returns empty map for single-level menu", () => {
    const tree: AppMenuNode[] = [
      { code: "a", title: "A" },
      { code: "b", title: "B" },
    ];
    const map = buildParentCodeMap(tree);
    expect(map.size).toBe(0);
  });

  it("maps child code to parent code for two-level menu", () => {
    const tree: AppMenuNode[] = [
      {
        code: "parent",
        title: "Parent",
        children: [
          { code: "child1", title: "Child 1" },
          { code: "child2", title: "Child 2" },
        ],
      },
    ];
    const map = buildParentCodeMap(tree);
    expect(map.get("child1")).toBe("parent");
    expect(map.get("child2")).toBe("parent");
    expect(map.has("parent")).toBe(false);
  });
});

// ─── resolveOpenKeys ─────────────────────────────────────────────────────────

describe("resolveOpenKeys", () => {
  const parentCodeMap = new Map([
    ["child1", "parent"],
    ["child2", "parent"],
  ]);

  it("returns [] when selectedKey is undefined", () => {
    expect(resolveOpenKeys(parentCodeMap, undefined)).toEqual([]);
  });

  it("returns [parentCode] when selectedKey has a parent", () => {
    expect(resolveOpenKeys(parentCodeMap, "child1")).toEqual(["parent"]);
  });

  it("returns [selectedKey] when selectedKey is top-level (no parent)", () => {
    expect(resolveOpenKeys(parentCodeMap, "top-level")).toEqual(["top-level"]);
  });
});

// ─── resolveDefaultNavigationCode ────────────────────────────────────────────

describe("resolveDefaultNavigationCode", () => {
  const codePathMap = new Map([
    ["page-a", "/a"],
    ["page-b", "/b"],
  ]);

  it("returns node.code when node itself has a route", () => {
    const node: AppMenuNode = { code: "page-a", title: "Page A" };
    expect(resolveDefaultNavigationCode(node, codePathMap)).toBe("page-a");
  });

  it("returns first child's code when only child has a route", () => {
    const node: AppMenuNode = {
      code: "group",
      title: "Group",
      children: [
        { code: "page-b", title: "Page B" },
        { code: "no-route", title: "No Route" },
      ],
    };
    expect(resolveDefaultNavigationCode(node, codePathMap)).toBe("page-b");
  });

  it("returns undefined when no route exists in subtree", () => {
    const node: AppMenuNode = {
      code: "group",
      title: "Group",
      children: [{ code: "no-route", title: "No Route" }],
    };
    expect(resolveDefaultNavigationCode(node, codePathMap)).toBeUndefined();
  });
});

// ─── resolveCurrentMenu ──────────────────────────────────────────────────────

describe("resolveCurrentMenu", () => {
  const codeAccessMap = new Map<string, MenuTreeData>([["code-a", { code: "code-a", title: "A" }]]);

  it("returns undefined when selectedKey is undefined", () => {
    expect(resolveCurrentMenu(codeAccessMap, undefined)).toBeUndefined();
  });

  it("returns node when selectedKey exists in map", () => {
    const result = resolveCurrentMenu(codeAccessMap, "code-a");
    expect(result?.code).toBe("code-a");
  });

  it("returns undefined when selectedKey is not in map", () => {
    expect(resolveCurrentMenu(codeAccessMap, "unknown")).toBeUndefined();
  });
});

// ─── filterRoutableMenuTree ──────────────────────────────────────────────────

describe("filterRoutableMenuTree", () => {
  const codePathMap = new Map([
    ["page-1", "/1"],
    ["page-2", "/2"],
  ]);

  it("keeps all nodes when all have routes", () => {
    const tree: MenuTreeData[] = [
      { code: "page-1", title: "P1" },
      { code: "page-2", title: "P2" },
    ];
    const result = filterRoutableMenuTree(tree, codePathMap);
    expect(result).toHaveLength(2);
  });

  it("returns empty array when no nodes have routes", () => {
    const tree: MenuTreeData[] = [{ code: "no-route", title: "NR" }];
    const result = filterRoutableMenuTree(tree, codePathMap);
    expect(result).toHaveLength(0);
  });

  it("prunes leaf nodes without routes, keeps parents with remaining children", () => {
    const tree: MenuTreeData[] = [
      {
        code: "group",
        title: "Group",
        children: [
          { code: "page-1", title: "P1" },
          { code: "no-route", title: "NR" },
        ],
      },
    ];
    const result = filterRoutableMenuTree(tree, codePathMap);
    expect(result).toHaveLength(1);
    expect(result[0].children).toHaveLength(1);
    expect(result[0].children![0].code).toBe("page-1");
  });

  it("removes parent when all children are pruned", () => {
    const tree: MenuTreeData[] = [
      {
        code: "group",
        title: "Group",
        children: [{ code: "no-route", title: "NR" }],
      },
    ];
    const result = filterRoutableMenuTree(tree, codePathMap);
    expect(result).toHaveLength(0);
  });
});
