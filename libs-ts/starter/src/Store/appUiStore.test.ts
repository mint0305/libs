import { describe, expect, it } from "vitest";
import { createAppUiStore } from "./appUiStore";

describe("createAppUiStore (base)", () => {
  it("creates store with base state", () => {
    const store = createAppUiStore();
    expect(store.getState().username).toBeNull();
    expect(store.getState().operationCodes).toEqual(new Set());
  });

  it("sets username", () => {
    const store = createAppUiStore();
    store.getState().setUsername("alice");
    expect(store.getState().username).toBe("alice");
  });

  it("sets operationCodes", () => {
    const store = createAppUiStore();
    store.getState().setOperationCodes(["read", "write"]);
    expect(store.getState().operationCodes).toEqual(new Set(["read", "write"]));
  });
});

describe("createAppUiStore (extended)", () => {
  it("creates store with extended state", () => {
    const store = createAppUiStore(true);
    expect(store.getState().pageCodes).toEqual(new Set());
    expect(store.getState().activeTopMenu).toBeUndefined();
    expect(store.getState().selectedPage).toBeUndefined();
    expect(store.getState().showSiderMenu).toBe(false);
  });

  it("sets extended fields", () => {
    const store = createAppUiStore(true);
    store.getState().setPageCodes(["page1"]);
    store.getState().setShowSiderMenu(true);
    expect(store.getState().pageCodes).toEqual(new Set(["page1"]));
    expect(store.getState().showSiderMenu).toBe(true);
  });

  it("sets activeTopMenu", () => {
    const store = createAppUiStore(true);
    const page = { code: "p1", title: "P1", path: "/p1" };
    store.getState().setActiveTopMenu(page);
    expect(store.getState().activeTopMenu).toEqual(page);
  });

  it("sets selectedPage", () => {
    const store = createAppUiStore(true);
    const page = { code: "p2", title: "P2", path: "/p2" };
    store.getState().setSelectedPage(page);
    expect(store.getState().selectedPage).toEqual(page);
  });
});
