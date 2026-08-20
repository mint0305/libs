import type { App } from "antd";
import type { ListPagedResponse } from "../types";

// ==================== 工具函数 ====================

export const DEFAULT_PAGE_SIZE = 10;

// 检查是否是 axios 风格的响应
export function isAxiosLikeResponse(response: unknown): response is { data?: ListPagedResponse } {
  return typeof response === "object" && response !== null && "data" in response;
}

// 处理表格错误
export function handleTableError(
  error: unknown,
  message: ReturnType<typeof App.useApp>["message"],
  t?: (key: string, opts?: Record<string, unknown>) => string,
) {
  const fallbackMsg = t?.("ui:table.loadFailed") ?? "请求失败";
  const errorMessage = error instanceof Error ? error.message : String(error ?? fallbackMsg);
  const template = t?.("ui:table.loadDataFailed", { message: errorMessage }) ?? `加载数据失败: ${errorMessage}`;
  message.error(template);

  if (import.meta.env.DEV) {
    console.error("[LibTable Request Error]:", error);
  }

  return {
    data: [],
    success: false,
    total: 0,
  };
}
