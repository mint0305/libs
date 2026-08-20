import type { App } from "antd";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_PAGE_SIZE, handleTableError, isAxiosLikeResponse } from "./utils";

function createMockMessage(): ReturnType<typeof App.useApp>["message"] {
  return {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    open: vi.fn(),
    destroy: vi.fn(),
  } as unknown as ReturnType<typeof App.useApp>["message"];
}

describe("DEFAULT_PAGE_SIZE", () => {
  it("should be 10", () => {
    expect(DEFAULT_PAGE_SIZE).toBe(10);
  });
});

describe("isAxiosLikeResponse", () => {
  it("returns true for axios-like response", () => {
    const response = { data: { content: [], totalElements: 0 } };
    expect(isAxiosLikeResponse(response)).toBe(true);
  });

  it("returns false for null", () => {
    expect(isAxiosLikeResponse(null)).toBe(false);
  });

  it("returns false for undefined", () => {
    expect(isAxiosLikeResponse(undefined)).toBe(false);
  });

  it("returns false for plain object without data", () => {
    expect(isAxiosLikeResponse({ content: [] })).toBe(false);
  });

  it("returns false for array", () => {
    expect(isAxiosLikeResponse([])).toBe(false);
  });
});

describe("handleTableError", () => {
  it("handles Error instance", () => {
    const mockMessage = createMockMessage();
    const error = new Error("network error");

    handleTableError(error, mockMessage);

    expect(mockMessage.error).toHaveBeenCalledWith("加载数据失败: network error");
  });

  it("handles string error", () => {
    const mockMessage = createMockMessage();

    handleTableError("string error", mockMessage);

    expect(mockMessage.error).toHaveBeenCalledWith("加载数据失败: string error");
  });

  it("handles null error", () => {
    const mockMessage = createMockMessage();

    handleTableError(null, mockMessage);

    expect(mockMessage.error).toHaveBeenCalledWith("加载数据失败: 请求失败");
  });

  it("returns error response structure", () => {
    const mockMessage = createMockMessage();
    const result = handleTableError(new Error("test"), mockMessage);

    expect(result).toEqual({
      data: [],
      success: false,
      total: 0,
    });
  });
});
