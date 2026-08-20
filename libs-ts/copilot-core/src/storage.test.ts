import { describe, expect, it } from "vitest";
import { createStorageKey, LocalStorageAdapter } from "./storage";
import type { ChatSession, StorageContext } from "./types";

const context: StorageContext = {
  appId: "app",
  tenantId: "tenant",
  userId: "user",
  sessionId: "session",
};

describe("storage", () => {
  it("creates stable namespaced keys", () => {
    expect(createStorageKey(context)).toBe("ai-assistant:app:tenant:user:session");
  });

  it("loads, saves, and clears sessions", async () => {
    const adapter = new LocalStorageAdapter();
    const session: ChatSession = {
      id: "session",
      messages: [],
      updatedAt: 1,
    };

    await adapter.save(context, session);
    await expect(adapter.load(context)).resolves.toEqual(session);

    await adapter.clear(context);
    await expect(adapter.load(context)).resolves.toBeNull();
  });
});
