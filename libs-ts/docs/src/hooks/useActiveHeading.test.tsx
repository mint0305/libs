import { fireEvent, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useActiveHeading } from "./useActiveHeading";

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("useActiveHeading", () => {
  it("uses the first outline item as the initial active heading", () => {
    const { result } = renderHook(() =>
      useActiveHeading([
        { depth: 2, id: "first", text: "First" },
        { depth: 2, id: "second", text: "Second" },
      ]),
    );

    expect(result.current).toBe("first");
  });

  it("updates the active heading from the app main scroll position", async () => {
    const root = document.createElement("main");
    root.className = "app-main";
    root.getBoundingClientRect = vi.fn(() => ({ bottom: 700, height: 600, left: 0, right: 900, toJSON: () => "", top: 100, width: 900, x: 0, y: 100 }));

    const firstHeading = document.createElement("h2");
    firstHeading.id = "first";
    firstHeading.getBoundingClientRect = vi.fn(() => ({
      bottom: 100,
      height: 40,
      left: 0,
      right: 900,
      toJSON: () => "",
      top: 80,
      width: 900,
      x: 0,
      y: 80,
    }));

    const secondHeading = document.createElement("h2");
    secondHeading.id = "second";
    secondHeading.getBoundingClientRect = vi.fn(() => ({
      bottom: 200,
      height: 40,
      left: 0,
      right: 900,
      toJSON: () => "",
      top: 160,
      width: 900,
      x: 0,
      y: 160,
    }));

    root.append(firstHeading, secondHeading);
    document.body.append(root);

    const { result } = renderHook(() =>
      useActiveHeading([
        { depth: 2, id: "first", text: "First" },
        { depth: 2, id: "second", text: "Second" },
      ]),
    );

    await waitFor(() => expect(result.current).toBe("first"));

    firstHeading.getBoundingClientRect = vi.fn(() => ({
      bottom: -280,
      height: 40,
      left: 0,
      right: 900,
      toJSON: () => "",
      top: -320,
      width: 900,
      x: 0,
      y: -320,
    }));
    secondHeading.getBoundingClientRect = vi.fn(() => ({
      bottom: 140,
      height: 40,
      left: 0,
      right: 900,
      toJSON: () => "",
      top: 120,
      width: 900,
      x: 0,
      y: 120,
    }));
    fireEvent.scroll(root);

    await waitFor(() => expect(result.current).toBe("second"));
  });
});
