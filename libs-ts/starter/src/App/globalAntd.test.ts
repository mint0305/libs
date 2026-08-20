import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// globalAntd 使用模块级状态，每次测试需重新加载模块
let globalAntd: typeof import("./globalAntd");

beforeEach(async () => {
  vi.resetModules();
  globalAntd = await import("./globalAntd");
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("globalAntd — uninitialized state", () => {
  it("globalMessage returns noop when not initialized (DEV warns)", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    // 调用未初始化的 message.success，应返回 noop 而不崩溃
    const result = globalAntd.globalMessage.success({ content: "test" });
    expect(result).toBeDefined();
    expect(warnSpy).toHaveBeenCalledWith("[globalAntd]", expect.stringContaining("message"));

    warnSpy.mockRestore();
  });

  it("globalNotification returns noop when not initialized", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const result = globalAntd.globalNotification.success({ message: "test" });
    expect(result).toBeDefined();
    warnSpy.mockRestore();
  });

  it("globalModal returns noop when not initialized", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const result = globalAntd.globalModal.success({ content: "test" });
    expect(result).toBeDefined();
    warnSpy.mockRestore();
  });
});

describe("globalAntd — initialized state", () => {
  it("proxies to actual message instance after initialization", () => {
    const mockMessage = {
      success: vi.fn().mockReturnValue({ destroy: vi.fn() }),
      error: vi.fn(),
      info: vi.fn(),
      warning: vi.fn(),
      loading: vi.fn(),
      open: vi.fn(),
      destroy: vi.fn(),
    };
    const mockNotification = {
      success: vi.fn(),
      error: vi.fn(),
      info: vi.fn(),
      warning: vi.fn(),
      open: vi.fn(),
      destroy: vi.fn(),
      close: vi.fn(),
    };
    const mockModal = {
      success: vi.fn(),
      error: vi.fn(),
      info: vi.fn(),
      warning: vi.fn(),
      confirm: vi.fn(),
      destroyAll: vi.fn(),
    };

    globalAntd.setGlobalAntdInstances({
      message: mockMessage as any,
      notification: mockNotification as any,
      modal: mockModal as any,
    });

    globalAntd.globalMessage.success({ content: "hello" });
    expect(mockMessage.success).toHaveBeenCalledWith({ content: "hello" });

    globalAntd.globalNotification.error({ message: "err" });
    expect(mockNotification.error).toHaveBeenCalledWith({ message: "err" });

    globalAntd.globalModal.confirm({ content: "ok?" });
    expect(mockModal.confirm).toHaveBeenCalledWith({ content: "ok?" });
  });

  it("aliases: message, notification, modal refer to global instances", () => {
    expect(globalAntd.message).toBe(globalAntd.globalMessage);
    expect(globalAntd.notification).toBe(globalAntd.globalNotification);
    expect(globalAntd.modal).toBe(globalAntd.globalModal);
  });
});
