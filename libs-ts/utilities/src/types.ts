/**
 * 基础类型定义
 */

export type PropertyKey = string | number | symbol;

export type AnyObject = Record<string, any>;

// 基础响应类型
export interface BaseResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
  success: boolean;
}

// 分页参数
export interface PageParam {
  pageIndex: number;
  pageSize: number;
}

// 分页结果
export interface PageResult<T> {
  content: T[];
  totalElements: number;
}

// 基础实体
export interface BaseEntity {
  id: number;
  createdAt?: string;
  updatedAt?: string;
}

// 请求选项
export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: unknown;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  responseType?: "json" | "blob" | "text";
  timeout?: number;
  retryCount?: number;
  enableCache?: boolean;
}

// 值包装器
export interface ValueWrapper<T> {
  value: T;
}

// 路由菜单项
export interface RouterMenuItem {
  path: string;
  name?: string;
  hidden?: boolean;
  element?: unknown;
  children?: RouterMenuItem[];
  routes?: RouterMenuItem[];
  [key: string]: unknown;
}
