import { describe, expect, it } from "vitest";
import { buildCodePathMap, buildMenuTreeFromRoutes } from "./menu";

describe("buildMenuTreeFromRoutes", () => {
  it("builds flat tree from single-level routes", () => {
    const routes = {
      "/home": { fullPath: "/home", options: { staticData: { menuCode: "home", title: "Home", menuType: "page" as const, sortOrder: 0 } } },
    };
    const tree = buildMenuTreeFromRoutes(routes);
    expect(tree).toHaveLength(1);
    expect(tree[0].code).toBe("home");
    expect(tree[0].title).toBe("Home");
    expect(tree[0].children).toBeUndefined();
  });

  it("builds nested tree from parent-child routes", () => {
    const routes = {
      "/settings": {
        fullPath: "/settings",
        options: { staticData: { menuCode: "settings", title: "Settings", menuType: "group" as const, sortOrder: 0 } },
      },
      "/settings/profile": {
        fullPath: "/settings/profile",
        options: { staticData: { menuCode: "profile", title: "Profile", menuType: "page" as const, sortOrder: 1 } },
      },
    };
    const tree = buildMenuTreeFromRoutes(routes);
    expect(tree).toHaveLength(1);
    expect(tree[0].code).toBe("settings");
    expect(tree[0].children).toHaveLength(1);
    expect(tree[0].children?.[0]?.code).toBe("profile");
  });

  it("skips routes with dynamic segments", () => {
    const routes = {
      "/users/$id": {
        fullPath: "/users/$id",
        options: { staticData: { menuCode: "userDetail", title: "User Detail", menuType: "page" as const, sortOrder: 0 } },
      },
    };
    const tree = buildMenuTreeFromRoutes(routes);
    expect(tree).toHaveLength(0);
  });

  it("skips routes without menuCode or title", () => {
    const routes = {
      "/hidden": { fullPath: "/hidden", options: { staticData: { menuType: "page" as const, sortOrder: 0 } } },
    };
    const tree = buildMenuTreeFromRoutes(routes);
    expect(tree).toHaveLength(0);
  });
});

describe("buildCodePathMap", () => {
  it("maps menuCode to fullPath for page routes", () => {
    const routes = {
      "/home": { fullPath: "/home", options: { staticData: { menuCode: "home", menuType: "page" as const } } },
    };
    const map = buildCodePathMap(routes);
    expect(map.get("home")).toBe("/home");
  });

  it("skips group routes", () => {
    const routes = {
      "/settings": { fullPath: "/settings", options: { staticData: { menuCode: "settings", menuType: "group" as const } } },
    };
    const map = buildCodePathMap(routes);
    expect(map.has("settings")).toBe(false);
  });

  it("skips routes with dynamic segments", () => {
    const routes = {
      "/users/$id": { fullPath: "/users/$id", options: { staticData: { menuCode: "userDetail", menuType: "page" as const } } },
    };
    const map = buildCodePathMap(routes);
    expect(map.has("userDetail")).toBe(false);
  });
});
