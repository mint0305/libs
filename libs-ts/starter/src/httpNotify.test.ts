import { describe, expect, it, vi } from "vitest";

vi.mock("@libs/ui", () => ({
  message: {
    error: vi.fn(),
    warning: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
  },
}));

import { httpNotify } from "./httpNotify";

const { message } = await import("@libs/ui");

describe("httpNotify", () => {
  it("calls message.error for error type", () => {
    httpNotify("something broke", "error");
    expect(message.error).toHaveBeenCalledWith("something broke");
  });

  it("calls message.warning for warning type", () => {
    httpNotify("slow response", "warning");
    expect(message.warning).toHaveBeenCalledWith("slow response");
  });
});
