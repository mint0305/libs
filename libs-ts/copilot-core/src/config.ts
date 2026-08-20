import { AssistantConfigError } from "./errors";
import { createHttpChatAdapter } from "./http-adapter";
import type { AssistantConfig, NormalizedAssistantConfig } from "./types";

export function normalizeConfig(config: AssistantConfig): NormalizedAssistantConfig {
  if (!config.appId) {
    throw new AssistantConfigError("appId is required");
  }

  if (!config.userId) {
    throw new AssistantConfigError("userId is required");
  }

  if (!config.chatAdapter && !config.apiUrl) {
    throw new AssistantConfigError("Either chatAdapter or apiUrl is required");
  }

  return {
    ...config,
    id: config.id ?? "default",
    sessionId: config.sessionId ?? "default",
    trigger: config.trigger ?? "floating",
    persistence: config.persistence ?? true,
    context: config.context ?? {},
    authProvider: normalizeAuthProvider(config),
    chatAdapter: config.chatAdapter ?? createHttpChatAdapter({ apiUrl: config.apiUrl ?? "", stream: config.stream }),
    // 新增字段默认值
    conversationMode: config.conversationMode ?? "multi",
    agents: config.agents ?? [],
    fileUpload: {
      apiUrl: config.fileUpload?.apiUrl,
      maxFiles: config.fileUpload?.maxFiles ?? 5,
      maxSize: config.fileUpload?.maxSize ?? 10 * 1024 * 1024, // 10MB
      accept: config.fileUpload?.accept,
    },
    actionHandlers: config.actionHandlers ?? [],
    ui: {
      panelWidth: config.ui?.panelWidth,
      panelHeight: config.ui?.panelHeight,
      minWidth: config.ui?.minWidth ?? 320,
      maxWidth: config.ui?.maxWidth ?? 640,
      minHeight: config.ui?.minHeight ?? 400,
      maxHeight: config.ui?.maxHeight ?? 800,
    },
    drag: {
      enabled: config.drag?.enabled ?? true,
      persist: config.drag?.persist ?? true,
      snapToEdge: config.drag?.snapToEdge ?? true,
      snapThreshold: config.drag?.snapThreshold ?? 40,
    },
    resize: {
      enabled: config.resize?.enabled ?? true,
      persistSize: config.resize?.persistSize ?? true,
    },
  };
}

function normalizeAuthProvider(config: AssistantConfig) {
  if (config.authProvider) {
    return config.authProvider;
  }

  if (config.getAuthToken) {
    return { getAuthToken: config.getAuthToken };
  }

  if (config.token) {
    return { token: config.token };
  }

  return undefined;
}
