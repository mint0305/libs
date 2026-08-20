import { describe, expect, it, vi } from "vitest";
import { normalizeConfig } from "./config";
import { AssistantConfigError } from "./errors";

describe("normalizeConfig", () => {
  it("requires appId and userId", () => {
    expect(() => normalizeConfig({ userId: "u1" } as never)).toThrow(AssistantConfigError);
    expect(() => normalizeConfig({ appId: "app" } as never)).toThrow(AssistantConfigError);
  });

  it("defaults trigger, instance id, and persistence", () => {
    const config = normalizeConfig({
      appId: "app",
      userId: "u1",
      apiUrl: "/chat",
    });

    expect(config.id).toBe("default");
    expect(config.trigger).toBe("floating");
    expect(config.persistence).toBe(true);
  });

  it("requires chatAdapter or apiUrl", () => {
    expect(() =>
      normalizeConfig({
        appId: "app",
        userId: "u1",
      }),
    ).toThrow(AssistantConfigError);
  });

  it("normalizes getAuthToken into auth provider", async () => {
    const getAuthToken = vi.fn().mockResolvedValue("token-1");
    const config = normalizeConfig({
      appId: "app",
      userId: "u1",
      apiUrl: "/chat",
      getAuthToken,
    });

    await expect(config.authProvider?.getAuthToken?.()).resolves.toBe("token-1");
  });
});
