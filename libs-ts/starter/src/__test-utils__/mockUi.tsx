import type { ReactNode } from "react";
import { vi } from "vitest";

/**
 * 过滤出可安全传递给 DOM 元素的 props（剔除函数和对象）。
 */
const filterDomProps = (props: Record<string, unknown>): Record<string, unknown> => {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (typeof value !== "function" && typeof value !== "object" && key !== "key") {
      result[key] = value;
    }
  }
  return result;
};

/**
 * 创建 @libs/ui 的轻量级 mock 组件，用于 shell/Auth 组件测试。
 * 每个 mock 只渲染可查询的 DOM 结构，不模拟 antd 行为。
 */
export const createMockUi = () => {
  const Flex = ({ children, "data-testid": testId, ...props }: { children?: ReactNode; "data-testid"?: string }) => (
    <div data-testid={testId ?? "mock-flex"} {...filterDomProps(props as Record<string, unknown>)}>
      {children}
    </div>
  );

  const Layout = ({ children, "data-testid": testId, ...props }: { children?: ReactNode; "data-testid"?: string }) => (
    <div data-testid={testId ?? "mock-layout"} {...filterDomProps(props as Record<string, unknown>)}>
      {children}
    </div>
  );

  const Menu = ({
    items,
    onClick,
    selectedKeys,
    mode,
    "data-testid": testId,
  }: {
    items?: Array<{ key: string; label?: ReactNode; children?: Array<{ key: string; label?: ReactNode }> }>;
    onClick?: (info: { key: string; keyPath: string[] }) => void;
    selectedKeys?: string[];
    mode?: string;
    "data-testid"?: string;
  }) => (
    <ul data-testid={testId ?? "mock-menu"} data-mode={mode} data-selected-keys={selectedKeys?.join(",")}>
      {items?.map((item) => (
        <li key={item.key} data-testid={`mock-menu-item-${item.key}`} onClick={() => onClick?.({ key: item.key, keyPath: [item.key] })}>
          {item.label}
          {item.children?.map((child) => (
            <ul key={child.key}>
              <li data-testid={`mock-menu-item-${child.key}`} onClick={() => onClick?.({ key: child.key, keyPath: [child.key, item.key] })}>
                {child.label}
              </li>
            </ul>
          ))}
        </li>
      ))}
    </ul>
  );

  const TypographyText = ({ children, onClick, "data-testid": testId, ...props }: { children?: ReactNode; onClick?: () => void; "data-testid"?: string }) => (
    <span data-testid={testId ?? "mock-typography-text"} onClick={onClick} {...filterDomProps(props as Record<string, unknown>)}>
      {children}
    </span>
  );

  const Typography = { Text: TypographyText };

  const Space = ({ children, "data-testid": testId }: { children?: ReactNode; "data-testid"?: string }) => (
    <div data-testid={testId ?? "mock-space"}>{children}</div>
  );

  const Watermark = ({ children }: { children?: ReactNode }) => <div data-testid="mock-watermark">{children}</div>;

  const Button = ({
    children,
    onClick,
    loading,
    type: _type,
    htmlType,
    danger,
    block: _block,
    "data-testid": testId,
  }: {
    children?: ReactNode;
    onClick?: () => void;
    loading?: boolean;
    type?: string;
    htmlType?: string;
    danger?: boolean;
    block?: boolean;
    "data-testid"?: string;
  }) => (
    <button
      type={(htmlType as "button" | "submit" | "reset") ?? "button"}
      onClick={onClick}
      disabled={loading}
      data-testid={testId ?? "mock-button"}
      data-loading={loading}
      data-danger={danger}
    >
      {children}
    </button>
  );

  const Card = ({ children, "data-testid": testId }: { children?: ReactNode; "data-testid"?: string }) => (
    <div data-testid={testId ?? "mock-card"}>{children}</div>
  );

  const Alert = ({ title, type }: { title?: ReactNode; type?: string }) => (
    <div data-testid="mock-alert" data-type={type} role="alert">
      {title}
    </div>
  );

  const Form = Object.assign(
    ({ children, onFinish: _onFinish, name }: { children?: ReactNode; onFinish?: (values: unknown) => void; name?: string }) => (
      <form
        data-testid="mock-form"
        data-name={name}
        onSubmit={(e) => {
          e.preventDefault();
          // 简单模拟：onFinish 需要外部测试通过 mock 触发
        }}
      >
        {children}
      </form>
    ),
    {
      Item: ({ children, label }: { children?: ReactNode; label?: string }) => (
        <div data-testid="mock-form-item" data-label={label}>
          {children}
        </div>
      ),
    },
  );

  const FormItemText = ({ label, name }: { label?: string; name?: string }) => (
    <div data-testid="mock-form-item-text" data-label={label}>
      <input name={name} data-testid={`mock-input-${name}`} />
    </div>
  );

  const FormItemPassword = ({ label, name }: { label?: string; name?: string }) => (
    <div data-testid="mock-form-item-password" data-label={label}>
      <input name={name} type="password" data-testid={`mock-input-${name}`} />
    </div>
  );

  const Modal = ({
    children,
    open,
    title,
    onOk,
    onCancel,
    confirmLoading,
    okText,
    cancelText,
  }: {
    children?: ReactNode;
    open?: boolean;
    title?: ReactNode;
    onOk?: () => void;
    onCancel?: () => void;
    confirmLoading?: boolean;
    okText?: string;
    cancelText?: string;
  }) =>
    open ? (
      <div data-testid="mock-modal" role="dialog">
        <div data-testid="mock-modal-title">{title}</div>
        <div data-testid="mock-modal-content">{children}</div>
        <button data-testid="mock-modal-ok" onClick={onOk} disabled={confirmLoading}>
          {okText ?? "OK"}
        </button>
        <button data-testid="mock-modal-cancel" onClick={onCancel}>
          {cancelText ?? "Cancel"}
        </button>
      </div>
    ) : null;

  const theme = {
    useToken: () => ({
      token: {
        colorBgContainer: "#fff",
        colorBorder: "#eee",
        colorBorderSecondary: "#f0f0f0",
        colorText: "#000",
      },
    }),
    darkAlgorithm: "dark-algorithm",
    compactAlgorithm: "compact-algorithm",
  };

  const ConfigProvider = ({ children }: { children?: ReactNode }) => <div data-testid="mock-config-provider">{children}</div>;

  const message = {
    useMessage: () => [
      {
        success: vi.fn(),
        error: vi.fn(),
        info: vi.fn(),
        warning: vi.fn(),
        loading: vi.fn(),
        open: vi.fn(),
        destroy: vi.fn(),
      },
      <div key="message-context" data-testid="mock-message-context" />,
    ],
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
  };

  const notification = {
    useNotification: () => [
      {
        success: vi.fn(),
        error: vi.fn(),
        info: vi.fn(),
        warning: vi.fn(),
        open: vi.fn(),
        destroy: vi.fn(),
        close: vi.fn(),
      },
      <div key="notification-context" data-testid="mock-notification-context" />,
    ],
  };

  return {
    Flex,
    Layout,
    Menu,
    Typography,
    Space,
    Watermark,
    Button,
    Card,
    Alert,
    Form,
    FormItemText,
    FormItemPassword,
    Modal,
    theme,
    ConfigProvider,
    message,
    notification,
  };
};

/**
 * 在测试文件中使用的便捷 helper：
 *
 * ```ts
 * import { createMockUi } from "../__test-utils__/mockUi";
 * const mockUi = createMockUi();
 * vi.mock("@libs/ui", () => mockUi);
 * ```
 */
export type MockUi = ReturnType<typeof createMockUi>;
