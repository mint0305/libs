import { AssistantError } from "./errors";
import type { ChatSession, StorageAdapter, StorageContext } from "./types";

export function createStorageKey(context: StorageContext): string {
  return ["ai-assistant", context.appId, context.tenantId ?? "default", context.userId, context.sessionId].join(":");
}

export class LocalStorageAdapter implements StorageAdapter {
  async load(context: StorageContext): Promise<ChatSession | null> {
    try {
      const raw = localStorage.getItem(createStorageKey(context));
      return raw ? (JSON.parse(raw) as ChatSession) : null;
    } catch (error) {
      throw new AssistantError("STORAGE_ERROR", "Failed to load assistant session", error);
    }
  }

  async save(context: StorageContext, session: ChatSession): Promise<void> {
    try {
      localStorage.setItem(createStorageKey(context), JSON.stringify(session));
    } catch (error) {
      throw new AssistantError("STORAGE_ERROR", "Failed to save assistant session", error);
    }
  }

  async clear(context: StorageContext): Promise<void> {
    try {
      localStorage.removeItem(createStorageKey(context));
    } catch (error) {
      throw new AssistantError("STORAGE_ERROR", "Failed to clear assistant session", error);
    }
  }
}
