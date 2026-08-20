/**
 * 全局 Ant Design 实例工具
 * 用于非组件场景（如 axios 拦截器、工具函数、hooks 等）访问 message、notification、modal
 *
 * @description
 * 使用方式：
 *
 * 1. 初始化（在 App.tsx 中已完成）
 * 在 AntdApp 组件内部渲染 InitGlobalAntd 组件
 *
 * 2. 在非组件场景中使用
 * import { message, notification, modal } from '@/utils/globalAntd';
 * 在 axios 拦截器、hooks 回调等场景中直接使用
 *
 * 3. 在组件中使用（推荐）
 * const { message, notification, modal } = App.useApp();
 *
 * @note
 * - 全局实例必须在 App.useApp() 可用的组件树中初始化
 * - 在组件内优先使用 App.useApp() 获取实例
 * - 仅在非组件场景（拦截器、工具函数、hooks 回调）中使用全局实例
 *
 */
import type { MessageInstance, ModalStaticFunctions, NotificationInstance } from "@libs/ui";

let message: MessageInstance | undefined;
let notification: NotificationInstance | undefined;
let modal: Omit<ModalStaticFunctions, "warn"> | undefined;
let isInitialized = false;

/**
 * 设置全局 Antd 实例
 * 由 InitGlobalAntd 组件内部调用
 */
export const setGlobalAntdInstances = (instances: {
  message: MessageInstance;
  modal: Omit<ModalStaticFunctions, "warn">;
  notification: NotificationInstance;
}) => {
  message = instances.message;
  modal = instances.modal;
  notification = instances.notification;
  isInitialized = true;
};

/**
 * 检查并获取 message 实例（带初始化检查）
 * 在开发环境下会输出警告
 */
const getMessageSafe = (): MessageInstance => {
  if (!isInitialized || !message) {
    if (import.meta.env.DEV) {
      const errorMsg = "Global message instance is not initialized. Please ensure InitGlobalAntd component.txt is rendered inside AntdApp.";
      console.warn("[globalAntd]", errorMsg);
    }
    // 返回一个临时的 no-op 实现，避免运行时错误
    const noop = () => ({ destroy: () => {} });
    return {
      success: noop,
      error: noop,
      info: noop,
      warning: noop,
      loading: noop,
      open: noop,
      destroy: () => {},
    } as unknown as MessageInstance;
  }
  return message;
};

/**
 * 检查并获取 notification 实例（带初始化检查）
 * 在开发环境下会输出警告
 */
const getNotificationSafe = (): NotificationInstance => {
  if (!isInitialized || !notification) {
    const errorMsg = "Global notification instance is not initialized. Please ensure InitGlobalAntd component.txt is rendered inside AntdApp.";
    if (import.meta.env.DEV) {
      console.warn("[globalAntd]", errorMsg);
    }
    const noopNotif = () => ({ destroy: () => {} });
    return {
      success: noopNotif,
      error: noopNotif,
      info: noopNotif,
      warning: noopNotif,
      open: noopNotif,
      destroy: () => {},
      close: () => {},
    } as unknown as NotificationInstance;
  }
  return notification;
};

/**
 * 检查并获取 modal 实例（带初始化检查）
 * 在开发环境下会输出警告
 */
const getModalSafe = (): Omit<ModalStaticFunctions, "warn"> => {
  if (!isInitialized || !modal) {
    const errorMsg = "Global modal instance is not initialized. Please ensure InitGlobalAntd component.txt is rendered inside AntdApp.";
    if (import.meta.env.DEV) {
      console.warn("[globalAntd]", errorMsg);
    }
    const noopModal = () => ({ destroy: () => {} });
    return {
      success: noopModal,
      error: noopModal,
      info: noopModal,
      warning: noopModal,
      confirm: noopModal,
      destroyAll: () => {},
    } as unknown as Omit<ModalStaticFunctions, "warn">;
  }
  return modal;
};

// 导出全局实例（通过 getter 访问，确保类型安全和初始化检查）
// 使用 Proxy 实现懒加载和初始化检查
export const globalMessage = new Proxy({} as MessageInstance, {
  get: (_target, prop) => {
    const instance = getMessageSafe();
    const value = instance[prop as keyof MessageInstance];
    return typeof value === "function" ? value.bind(instance) : value;
  },
}) as MessageInstance;

export const globalNotification = new Proxy({} as NotificationInstance, {
  get: (_target, prop) => {
    const instance = getNotificationSafe();
    const value = instance[prop as keyof NotificationInstance];
    return typeof value === "function" ? value.bind(instance) : value;
  },
}) as NotificationInstance;

export const globalModal = new Proxy({} as Omit<ModalStaticFunctions, "warn">, {
  get: (_target, prop) => {
    const instance = getModalSafe();
    const value = instance[prop as keyof Omit<ModalStaticFunctions, "warn">];
    return typeof value === "function" ? value.bind(instance) : value;
  },
}) as Omit<ModalStaticFunctions, "warn">;

// 为了保持向后兼容，导出 message、notification、modal
export { globalMessage as message, globalModal as modal, globalNotification as notification };
